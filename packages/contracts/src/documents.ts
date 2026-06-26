import { z } from 'zod';

export const documentStatusSchema = z.enum(['uploaded', 'extracted', 'failed']);
export type DocumentStatus = z.infer<typeof documentStatusSchema>;

/** `POST /documents` (internal) — the BFF stores a raw upload for the caller. */
export const storeDocumentRequestSchema = z.object({
  filename: z.string().min(1),
  mediaType: z.string().min(1),
  contentBase64: z.string().min(1),
});
export type StoreDocumentRequest = z.infer<typeof storeDocumentRequestSchema>;

export const storeDocumentResponseSchema = z.object({
  documentId: z.string(),
  status: documentStatusSchema,
});
export type StoreDocumentResponse = z.infer<typeof storeDocumentResponseSchema>;

/** `GET /documents/:id/raw` — the Advisor fetches bytes to send to the LLM. */
export const rawDocumentSchema = z.object({
  contentBase64: z.string(),
  mediaType: z.string(),
});
export type RawDocument = z.infer<typeof rawDocumentSchema>;

/** `GET /documents/:id` and list entries — metadata + extraction status. */
export const documentSummarySchema = z.object({
  documentId: z.string(),
  filename: z.string(),
  mediaType: z.string(),
  status: documentStatusSchema,
  createdAt: z.string(),
});
export type DocumentSummary = z.infer<typeof documentSummarySchema>;
