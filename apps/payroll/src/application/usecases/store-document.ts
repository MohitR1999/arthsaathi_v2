import type { DocumentStatus } from '@arthsaathi/contracts';
import type { Clock, IdGenerator } from '@arthsaathi/shared';
import type { DocumentRepository } from '../ports/outbound/document-repository';

export interface StoreDocumentInput {
  ownerId: string;
  filename: string;
  mediaType: string;
  contentBase64: string;
}

export interface StoreDocumentResult {
  documentId: string;
  status: DocumentStatus;
}

/** Stores a raw upload as `uploaded`. Does not call the LLM (that's the Advisor). */
export class StoreDocument {
  constructor(
    private readonly docs: DocumentRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(input: StoreDocumentInput): Promise<StoreDocumentResult> {
    const documentId = this.ids.next();
    await this.docs.save({
      _id: documentId,
      ownerId: input.ownerId,
      filename: input.filename,
      mediaType: input.mediaType,
      contentBase64: input.contentBase64,
      status: 'uploaded',
      createdAt: this.clock.now(),
    });
    return { documentId, status: 'uploaded' };
  }
}
