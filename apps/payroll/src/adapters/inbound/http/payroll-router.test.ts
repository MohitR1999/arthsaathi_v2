import { FakeClock, FakeIdGenerator, buildPayslipExtraction } from '@arthsaathi/test-utils';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../../app';
import { GetDeclarations } from '../../../application/usecases/get-declarations';
import { GetDocument } from '../../../application/usecases/get-document';
import { GetPayrollRecords } from '../../../application/usecases/get-payroll-records';
import { GetRawDocument } from '../../../application/usecases/get-raw-document';
import { SaveDeclaration } from '../../../application/usecases/save-declaration';
import { SaveExtraction } from '../../../application/usecases/save-extraction';
import { StoreDocument } from '../../../application/usecases/store-document';
import { InMemoryDeclarationRepository } from '../../../test/fakes/in-memory-declaration-repository';
import { InMemoryDocumentRepository } from '../../../test/fakes/in-memory-document-repository';
import { InMemoryPayrollRecordRepository } from '../../../test/fakes/in-memory-payroll-record-repository';

const INTERNAL = 'internal-secret';
const headers = (userId: string) => ({ 'X-Internal-Token': INTERNAL, 'X-User-Id': userId });
const upload = { filename: 'p.pdf', mediaType: 'application/pdf', contentBase64: 'QQ==' };

function buildTestApp() {
  const docs = new InMemoryDocumentRepository();
  const records = new InMemoryPayrollRecordRepository();
  const declarations = new InMemoryDeclarationRepository();
  const clock = new FakeClock();
  return createApp({
    storeDocument: new StoreDocument(docs, new FakeIdGenerator('doc'), clock),
    getDocument: new GetDocument(docs),
    getRawDocument: new GetRawDocument(docs),
    saveExtraction: new SaveExtraction(docs, records, new FakeIdGenerator('rec'), clock),
    getPayrollRecords: new GetPayrollRecords(records),
    getDeclarations: new GetDeclarations(declarations),
    saveDeclaration: new SaveDeclaration(declarations, new FakeIdGenerator('decl'), clock),
    internalToken: INTERNAL,
  });
}

describe('Payroll inbound HTTP', () => {
  it('rejects a request without the internal token (401)', async () => {
    const res = await request(buildTestApp()).post('/documents').set('X-User-Id', 'alice').send(upload);
    expect(res.status).toBe(401);
  });

  it('stores a doc, returns its bytes, extracts, and lists the owner record', async () => {
    const app = buildTestApp();

    const store = await request(app).post('/documents').set(headers('alice')).send(upload);
    expect(store.status).toBe(201);
    const id = store.body.documentId;

    const raw = await request(app).get(`/documents/${id}/raw`).set(headers('alice'));
    expect(raw.body).toEqual({ contentBase64: 'QQ==', mediaType: 'application/pdf' });

    const ext = await request(app)
      .put(`/documents/${id}/extracted`)
      .set(headers('alice'))
      .send(buildPayslipExtraction({ netPay: 72300 }));
    expect(ext.status).toBe(200);
    expect(ext.body.payrollRecordId).toBeTruthy();

    const recs = await request(app).get('/payroll/records').set(headers('alice'));
    expect(recs.body.records).toHaveLength(1);
    expect(recs.body.records[0].netPay).toBe(72300);
    expect(recs.body.records[0].documentId).toBe(id);
  });

  it('does not expose another user document (404)', async () => {
    const app = buildTestApp();
    const store = await request(app).post('/documents').set(headers('alice')).send(upload);
    const res = await request(app).get(`/documents/${store.body.documentId}/raw`).set(headers('mallory'));
    expect(res.status).toBe(404);
  });

  it('saves and lists tax declarations for the owner', async () => {
    const app = buildTestApp();
    const declared = { sec80C: 150000, sec80D: 25000, hraClaim: 0, homeLoanInterest: 0 };

    const saved = await request(app)
      .post('/payroll/declarations')
      .set(headers('alice'))
      .send({ financialYear: '2024-25', declared });
    expect(saved.status).toBe(201);
    expect(saved.body.declared.sec80C).toBe(150000);

    const list = await request(app).get('/payroll/declarations').set(headers('alice'));
    expect(list.body.declarations).toHaveLength(1);

    const bob = await request(app).get('/payroll/declarations').set(headers('bob'));
    expect(bob.body.declarations).toEqual([]);
  });

  it('scopes payroll records per user', async () => {
    const app = buildTestApp();
    const store = await request(app).post('/documents').set(headers('alice')).send(upload);
    await request(app)
      .put(`/documents/${store.body.documentId}/extracted`)
      .set(headers('alice'))
      .send(buildPayslipExtraction());

    const bob = await request(app).get('/payroll/records').set(headers('bob'));
    expect(bob.body.records).toEqual([]);
  });
});
