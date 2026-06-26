import { z } from 'zod';

/** Declared tax-saving deductions for a financial year. */
export const declaredDeductionsSchema = z.object({
  sec80C: z.number().nonnegative().default(0),
  sec80D: z.number().nonnegative().default(0),
  hraClaim: z.number().nonnegative().default(0),
  homeLoanInterest: z.number().nonnegative().default(0),
});
export type DeclaredDeductions = z.infer<typeof declaredDeductionsSchema>;

/** A tax declaration on the wire (internal ownerId is never exposed). */
export const taxDeclarationSchema = z.object({
  financialYear: z.string(),
  declared: declaredDeductionsSchema,
  updatedAt: z.string(),
});
export type TaxDeclaration = z.infer<typeof taxDeclarationSchema>;

/** `POST /payroll/declarations` and `POST /api/declarations`. */
export const saveDeclarationRequestSchema = z.object({
  financialYear: z.string().min(1),
  declared: declaredDeductionsSchema,
});
export type SaveDeclarationRequest = z.infer<typeof saveDeclarationRequestSchema>;

export const declarationsResponseSchema = z.object({
  declarations: z.array(taxDeclarationSchema),
});
export type DeclarationsResponse = z.infer<typeof declarationsResponseSchema>;
