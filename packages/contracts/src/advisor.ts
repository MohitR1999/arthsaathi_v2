import { z } from 'zod';
import { payslipExtractionSchema } from './payslip';

/** `POST /advisor/extract` — extract a stored document's payslip fields. */
export const extractRequestSchema = z.object({
  documentId: z.string().min(1),
});
export type ExtractRequest = z.infer<typeof extractRequestSchema>;

export const extractResponseSchema = z.object({
  documentId: z.string(),
  extracted: payslipExtractionSchema,
  payrollRecordId: z.string(),
});
export type ExtractResponse = z.infer<typeof extractResponseSchema>;

/** Provenance of an answer: exactly which owner-scoped ids were fed to the LLM. */
export const groundedOnSchema = z.object({
  payrollRecordIds: z.array(z.string()),
  documentIds: z.array(z.string()),
});
export type GroundedOn = z.infer<typeof groundedOnSchema>;

/** `POST /advisor/qa` — grounded question answering. */
export const qaRequestSchema = z.object({
  question: z.string().min(1),
  documentId: z.string().optional(),
});
export type QaRequest = z.infer<typeof qaRequestSchema>;

export const qaResponseSchema = z.object({
  answer: z.string(),
  groundedOn: groundedOnSchema,
  assumptions: z.array(z.string()),
});
export type QaResponse = z.infer<typeof qaResponseSchema>;

/** `POST /advisor/explain` — explain a salary component, grounded in a record. */
export const explainRequestSchema = z.object({
  component: z.string().min(1),
  payrollRecordId: z.string().optional(),
});
export type ExplainRequest = z.infer<typeof explainRequestSchema>;

export const explainResponseSchema = z.object({
  component: z.string(),
  explanation: z.string(),
  groundedOn: groundedOnSchema,
});
export type ExplainResponse = z.infer<typeof explainResponseSchema>;

/** `POST /advisor/simulate-tax` — estimate the impact of additional 80C investment. */
export const simulateTaxRequestSchema = z.object({
  additional80C: z.number().nonnegative().optional(),
  otherAssumptions: z.array(z.string()).optional(),
});
export type SimulateTaxRequest = z.infer<typeof simulateTaxRequestSchema>;

export const simulateTaxResponseSchema = z.object({
  current: z.number(),
  projected: z.number(),
  delta: z.number(),
  assumptions: z.array(z.string()),
});
export type SimulateTaxResponse = z.infer<typeof simulateTaxResponseSchema>;

/** `POST /advisor/checklist` — per-deduction investment-proof checklist. */
export const checklistStatusSchema = z.enum(['missing', 'declared', 'verified']);
export type ChecklistStatus = z.infer<typeof checklistStatusSchema>;

export const checklistItemSchema = z.object({
  item: z.string(),
  requiredProof: z.string(),
  declaredAmount: z.number(),
  evidenceSeenInPayslip: z.boolean(),
  status: checklistStatusSchema,
});
export type ChecklistItem = z.infer<typeof checklistItemSchema>;

export const checklistRequestSchema = z.object({
  financialYear: z.string().optional(),
});
export type ChecklistRequest = z.infer<typeof checklistRequestSchema>;

export const checklistResponseSchema = z.object({
  financialYear: z.string().optional(),
  items: z.array(checklistItemSchema),
});
export type ChecklistResponse = z.infer<typeof checklistResponseSchema>;
