import type { DocumentSummary, PayslipExtraction } from '@arthsaathi/contracts';
import { ownedCollection } from '@arthsaathi/shared';
import type { Db } from 'mongodb';
import type { DocumentRepository } from '../../../application/ports/outbound/document-repository';
import type { StoredDocument } from '../../../domain/document';

/** Mongo-backed {@link DocumentRepository}; ownerId forced into every query. */
export class MongoDocumentRepository implements DocumentRepository {
  private readonly coll: ReturnType<typeof ownedCollection<StoredDocument>>;

  constructor(db: Db) {
    this.coll = ownedCollection<StoredDocument>(db, 'documents');
  }

  async save(doc: StoredDocument): Promise<void> {
    await this.coll.insert(doc);
  }

  async findById(ownerId: string, id: string): Promise<StoredDocument | null> {
    return this.coll.findOne(ownerId, { _id: id });
  }

  async listByOwner(ownerId: string): Promise<DocumentSummary[]> {
    const docs = await this.coll.find(ownerId);
    return docs.map((d) => ({
      documentId: d._id,
      filename: d.filename,
      mediaType: d.mediaType,
      status: d.status,
      createdAt: d.createdAt.toISOString(),
    }));
  }

  async saveExtraction(ownerId: string, id: string, extraction: PayslipExtraction): Promise<boolean> {
    return this.coll.updateOne(ownerId, { _id: id }, { $set: { extraction, status: 'extracted' } });
  }
}
