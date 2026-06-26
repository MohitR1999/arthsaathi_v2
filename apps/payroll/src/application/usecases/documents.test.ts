import { NotFoundError } from '@arthsaathi/shared';
import { FakeClock, FakeIdGenerator, buildPayslipExtraction } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { InMemoryDocumentRepository } from '../../test/fakes/in-memory-document-repository';
import { InMemoryPayrollRecordRepository } from '../../test/fakes/in-memory-payroll-record-repository';
import { GetDocument } from './get-document';
import { GetPayrollRecords } from './get-payroll-records';
import { GetRawDocument } from './get-raw-document';
import { SaveExtraction } from './save-extraction';
import { StoreDocument } from './store-document';

function setup() {
  const docs = new InMemoryDocumentRepository();
  const records = new InMemoryPayrollRecordRepository();
  const clock = new FakeClock();
  return {
    store: new StoreDocument(docs, new FakeIdGenerator('doc'), clock),
    getDoc: new GetDocument(docs),
    getRaw: new GetRawDocument(docs),
    saveExtraction: new SaveExtraction(docs, records, new FakeIdGenerator('rec'), clock),
    getRecords: new GetPayrollRecords(records),
  };
}

const upload = { ownerId: 'alice', filename: 'p.pdf', mediaType: 'application/pdf', contentBase64: 'QQ==' };

describe('StoreDocument + ownership', () => {
  it('stores a raw document as uploaded and returns its id', async () => {
    const res = await setup().store.execute(upload);
    expect(res.status).toBe('uploaded');
    expect(res.documentId).toBe('doc-1');
  });

  it('does NOT let another user read the document (cross-user -> NotFound)', async () => {
    const { store, getDoc } = setup();
    const { documentId } = await store.execute(upload);
    await expect(getDoc.execute('mallory', documentId)).rejects.toBeInstanceOf(NotFoundError);
    expect((await getDoc.execute('alice', documentId))._id).toBe(documentId);
  });

  it('does NOT leak raw bytes to another user', async () => {
    const { store, getRaw } = setup();
    const { documentId } = await store.execute(upload);
    await expect(getRaw.execute('mallory', documentId)).rejects.toBeInstanceOf(NotFoundError);
    expect(await getRaw.execute('alice', documentId)).toEqual({
      contentBase64: 'QQ==',
      mediaType: 'application/pdf',
    });
  });
});

describe('SaveExtraction', () => {
  it('persists the extraction and materializes a payroll record for the owner', async () => {
    const { store, saveExtraction, getRecords } = setup();
    const { documentId } = await store.execute(upload);

    const res = await saveExtraction.execute('alice', documentId, buildPayslipExtraction({ netPay: 72300 }));
    expect(res.documentId).toBe(documentId);
    expect(res.payrollRecordId).toBe('rec-1');

    const records = await getRecords.execute('alice');
    expect(records).toHaveLength(1);
    expect(records[0]?.netPay).toBe(72300);
    expect(records[0]?.documentId).toBe(documentId);
  });

  it('rejects extraction for a document owned by someone else (NotFound)', async () => {
    const { store, saveExtraction } = setup();
    const { documentId } = await store.execute(upload);
    await expect(
      saveExtraction.execute('mallory', documentId, buildPayslipExtraction()),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
