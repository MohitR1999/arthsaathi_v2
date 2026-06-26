import type { RawDocument } from '@arthsaathi/contracts';
import { NotFoundError } from '@arthsaathi/shared';
import type { DocumentRepository } from '../ports/outbound/document-repository';

/** Returns an owned document's bytes (the Advisor sends these to the LLM). */
export class GetRawDocument {
  constructor(private readonly docs: DocumentRepository) {}

  async execute(ownerId: string, id: string): Promise<RawDocument> {
    const doc = await this.docs.findById(ownerId, id);
    if (!doc) {
      throw new NotFoundError('document not found');
    }
    return { contentBase64: doc.contentBase64, mediaType: doc.mediaType };
  }
}
