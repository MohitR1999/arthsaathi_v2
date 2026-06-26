import { payslipExtractionSchema, storeDocumentRequestSchema } from '@arthsaathi/contracts';
import { asyncHandler, getUserId, internalAuth, requireUser } from '@arthsaathi/shared';
import { Router } from 'express';
import type { GetDocument } from '../../../application/usecases/get-document';
import type { GetPayrollRecords } from '../../../application/usecases/get-payroll-records';
import type { GetRawDocument } from '../../../application/usecases/get-raw-document';
import type { SaveExtraction } from '../../../application/usecases/save-extraction';
import type { StoreDocument } from '../../../application/usecases/store-document';
import { toPayrollRecordDto } from './mappers';

export interface PayrollRouterDeps {
  storeDocument: StoreDocument;
  getDocument: GetDocument;
  getRawDocument: GetRawDocument;
  saveExtraction: SaveExtraction;
  getPayrollRecords: GetPayrollRecords;
  internalToken: string;
}

/** Inbound HTTP adapter. Every route is internal (BFF-only) and owner-scoped. */
export function buildPayrollRouter(deps: PayrollRouterDeps): Router {
  const router = Router();
  router.use(internalAuth(deps.internalToken));
  router.use(requireUser);

  router.post(
    '/documents',
    asyncHandler(async (req, res) => {
      const body = storeDocumentRequestSchema.parse(req.body);
      const result = await deps.storeDocument.execute({ ownerId: getUserId(res), ...body });
      res.status(201).json(result);
    }),
  );

  router.get(
    '/documents/:id',
    asyncHandler(async (req, res) => {
      const doc = await deps.getDocument.execute(getUserId(res), req.params.id!);
      res.json({
        documentId: doc._id,
        filename: doc.filename,
        mediaType: doc.mediaType,
        status: doc.status,
        createdAt: doc.createdAt.toISOString(),
      });
    }),
  );

  router.get(
    '/documents/:id/raw',
    asyncHandler(async (req, res) => {
      res.json(await deps.getRawDocument.execute(getUserId(res), req.params.id!));
    }),
  );

  router.put(
    '/documents/:id/extracted',
    asyncHandler(async (req, res) => {
      const extraction = payslipExtractionSchema.parse(req.body);
      const result = await deps.saveExtraction.execute(getUserId(res), req.params.id!, extraction);
      res.json(result);
    }),
  );

  router.get(
    '/payroll/records',
    asyncHandler(async (_req, res) => {
      const records = await deps.getPayrollRecords.execute(getUserId(res));
      res.json({ records: records.map(toPayrollRecordDto) });
    }),
  );

  return router;
}
