import { SystemClock, UuidGenerator } from '@arthsaathi/shared';
import type { Db } from 'mongodb';
import { MongoDeclarationRepository } from '../adapters/outbound/mongo/declaration-repository';
import { MongoDocumentRepository } from '../adapters/outbound/mongo/document-repository';
import { MongoPayrollRecordRepository } from '../adapters/outbound/mongo/payroll-record-repository';
import { GetDeclarations } from '../application/usecases/get-declarations';
import { GetDocument } from '../application/usecases/get-document';
import { GetPayrollRecords } from '../application/usecases/get-payroll-records';
import { GetRawDocument } from '../application/usecases/get-raw-document';
import { SaveDeclaration } from '../application/usecases/save-declaration';
import { SaveExtraction } from '../application/usecases/save-extraction';
import { StoreDocument } from '../application/usecases/store-document';
import type { Container } from '../app';

export interface PayrollConfig {
  internalToken: string;
}

/** Composition root: wire Mongo adapters into the use cases. */
export function buildContainer(db: Db, config: PayrollConfig): Container {
  const docs = new MongoDocumentRepository(db);
  const records = new MongoPayrollRecordRepository(db);
  const declarations = new MongoDeclarationRepository(db);
  const ids = new UuidGenerator();
  const clock = new SystemClock();

  return {
    storeDocument: new StoreDocument(docs, ids, clock),
    getDocument: new GetDocument(docs),
    getRawDocument: new GetRawDocument(docs),
    saveExtraction: new SaveExtraction(docs, records, ids, clock),
    getPayrollRecords: new GetPayrollRecords(records),
    getDeclarations: new GetDeclarations(declarations),
    saveDeclaration: new SaveDeclaration(declarations, ids, clock),
    internalToken: config.internalToken,
  };
}
