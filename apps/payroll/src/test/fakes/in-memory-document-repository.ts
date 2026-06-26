import type { DocumentSummary, PayslipExtraction } from '@arthsaathi/contracts';
import type { DocumentRepository } from '../../application/ports/outbound/document-repository';
import type { StoredDocument } from '../../domain/document';

/** In-memory {@link DocumentRepository} enforcing owner scoping like the Mongo adapter. */
export class InMemoryDocumentRepository implements DocumentRepository {
  readonly docs = new Map<string, StoredDocument>();

  async save(doc: StoredDocument): Promise<void> {
    this.docs.set(doc._id, doc);
  }

  async findById(ownerId: string, id: string): Promise<StoredDocument | null> {
    const doc = this.docs.get(id);
    return doc && doc.ownerId === ownerId ? doc : null;
  }

  async listByOwner(ownerId: string): Promise<DocumentSummary[]> {
    return [...this.docs.values()]
      .filter((d) => d.ownerId === ownerId)
      .map((d) => ({
        documentId: d._id,
        filename: d.filename,
        mediaType: d.mediaType,
        status: d.status,
        createdAt: d.createdAt.toISOString(),
      }));
  }

  async saveExtraction(ownerId: string, id: string, extraction: PayslipExtraction): Promise<boolean> {
    const doc = await this.findById(ownerId, id);
    if (!doc) return false;
    doc.extraction = extraction;
    doc.status = 'extracted';
    return true;
  }
}
