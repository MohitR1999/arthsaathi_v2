import { buildPayslipExtraction } from '@arthsaathi/test-utils';
import { beforeEach, describe, expect, it } from 'vitest';
import type { DocumentRepository } from '../../application/ports/outbound/document-repository';
import type { StoredDocument } from '../../domain/document';

function aDoc(overrides: Partial<StoredDocument> = {}): StoredDocument {
  return {
    _id: 'doc-1',
    ownerId: 'alice',
    filename: 'p.pdf',
    mediaType: 'application/pdf',
    contentBase64: 'QQ==',
    status: 'uploaded',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    ...overrides,
  };
}

/**
 * Behaviour every {@link DocumentRepository} must satisfy — run against the
 * in-memory fake AND the real Mongo adapter so the ownership invariant is
 * enforced identically by both.
 */
export function documentRepositoryContract(
  label: string,
  makeRepo: () => DocumentRepository | Promise<DocumentRepository>,
): void {
  describe(`DocumentRepository contract: ${label}`, () => {
    let repo: DocumentRepository;

    beforeEach(async () => {
      repo = await makeRepo();
    });

    it('finds a document for its owner, but not for another user', async () => {
      await repo.save(aDoc());
      expect((await repo.findById('alice', 'doc-1'))?.filename).toBe('p.pdf');
      expect(await repo.findById('mallory', 'doc-1')).toBeNull();
    });

    it('lists only the owner documents', async () => {
      await repo.save(aDoc({ _id: 'd1', ownerId: 'alice' }));
      await repo.save(aDoc({ _id: 'd2', ownerId: 'bob' }));
      const list = await repo.listByOwner('alice');
      expect(list.map((d) => d.documentId)).toEqual(['d1']);
    });

    it('saveExtraction is owner-scoped and flips status to extracted', async () => {
      await repo.save(aDoc());
      expect(await repo.saveExtraction('mallory', 'doc-1', buildPayslipExtraction())).toBe(false);
      expect(await repo.saveExtraction('alice', 'doc-1', buildPayslipExtraction({ netPay: 123 }))).toBe(true);

      const updated = await repo.findById('alice', 'doc-1');
      expect(updated?.status).toBe('extracted');
      expect(updated?.extraction?.netPay).toBe(123);
    });
  });
}
