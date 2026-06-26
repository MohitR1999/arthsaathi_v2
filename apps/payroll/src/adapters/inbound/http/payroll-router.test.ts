import { FakeClock, FakeIdGenerator, buildPayslipExtraction } from '@arthsaathi/test-utils';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../../app';
import { GetDocument } from '../../../application/usecases/get-document';
import { GetPayrollRecords } from '../../../application/usecases/get-payroll-records';
import { GetRawDocument } from '../../../application/usecases/get-raw-document';
import { SaveExtraction } from '../../../application/usecases/save-extraction';
import { StoreDocument } from '../../../application/usecases/store-document';
import { InMemoryDocumentRepository } from '../../../test/fakes/in-memory-document-repository';
import { InMemoryPayrollRecordRepository } from '../../../test/fakes/in-memory-payroll-record-repository';

const INTERNAL = 'internal-secret';
const headers = (userId: string) => ({ 'X-Internal-Token': INTERNAL, 'X-User-Id': userId });
const upload = { filename: 'p.pdf', mediaType: 'application/pdf', contentBase64: 'QQ==' };

function buildTestApp() {
  const docs = new InMemoryDocumentRepository();
  const records = new InMemoryPayrollRecordRepository();
  const clock = new FakeClock();
  return createApp({
    storeDocument: new StoreDocument(docs, new FakeIdGenerator('doc'), clock),
    getDocument: new GetDocument(docs),
    getRawDocument: new GetRawDocument(docs),
    saveExtraction: new SaveExtraction(docs, records, new FakeIdGenerator('rec'), clock),
    getPayrollRecords: new GetPayrollRecords(records),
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
