import { z } from 'zod';
import { payslipExtractionSchema } from './payslip';

/** `POST /api/payslips` (public, via BFF). M1 accepts JSON; M3 adds multipart. */
export const uploadPayslipRequestSchema = z.object({
  filename: z.string().min(1),
  mediaType: z.string().min(1),
  contentBase64: z.string().min(1),
});
export type UploadPayslipRequest = z.infer<typeof uploadPayslipRequestSchema>;

export const uploadPayslipResponseSchema = z.object({
  documentId: z.string(),
  extracted: payslipExtractionSchema,
  payrollRecordId: z.string(),
});
export type UploadPayslipResponse = z.infer<typeof uploadPayslipResponseSchema>;
