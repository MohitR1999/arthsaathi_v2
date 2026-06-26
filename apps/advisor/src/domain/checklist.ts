import type { ChecklistItem, DeclaredDeductions, PayrollRecord } from '@arthsaathi/contracts';

const present = (value: number | null | undefined): boolean =>
  typeof value === 'number' && value > 0;

interface Category {
  key: keyof DeclaredDeductions;
  item: string;
  requiredProof: string;
  evidence: (record?: PayrollRecord) => boolean;
}

const CATEGORIES: Category[] = [
  {
    key: 'sec80C',
    item: 'Section 80C',
    requiredProof: 'Investment proofs (ELSS, PPF, LIC, etc.)',
    evidence: (r) => present(r?.deductions.pf), // PF is an 80C component visible on the payslip
  },
  {
    key: 'sec80D',
    item: 'Section 80D (health insurance)',
    requiredProof: 'Health insurance premium receipts',
    evidence: () => false,
  },
  {
    key: 'hraClaim',
    item: 'HRA exemption',
    requiredProof: 'Rent receipts / rent agreement',
    evidence: (r) => present(r?.hra),
  },
  {
    key: 'homeLoanInterest',
    item: 'Home loan interest (Section 24)',
    requiredProof: "Lender's interest certificate",
    evidence: () => false,
  },
];

/**
 * Derives an investment-proof checklist: for each deduction category, the
 * declared amount, whether the payslip shows evidence, and a status —
 * `missing` (not declared), `declared` (declared, proof pending), or
 * `verified` (evidence seen on the payslip).
 */
export function buildProofChecklist(
  declared: DeclaredDeductions | undefined,
  record?: PayrollRecord,
): ChecklistItem[] {
  return CATEGORIES.map((category) => {
    const declaredAmount = declared?.[category.key] ?? 0;
    const evidenceSeenInPayslip = category.evidence(record);
    const status =
      declaredAmount > 0 ? (evidenceSeenInPayslip ? 'verified' : 'declared') : 'missing';

    return {
      item: category.item,
      requiredProof: category.requiredProof,
      declaredAmount,
      evidenceSeenInPayslip,
      status,
    };
  });
}
