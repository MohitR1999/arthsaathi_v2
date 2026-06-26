import { NotFoundError } from '@arthsaathi/shared';
import type { DocumentRepository } from '../ports/outbound/document-repository';
import type { StoredDocument } from '../../domain/document';

/** Fetches an owned document or throws NotFound (wrong owner is indistinguishable from absent). */
export class GetDocument {
  constructor(private readonly docs: DocumentRepository) {}

  async execute(ownerId: string, id: string): Promise<StoredDocument> {
    const doc = await this.docs.findById(ownerId, id);
    if (!doc) {
      throw new NotFoundError('document not found');
    }
    return doc;
  }
}
