/**
 * Base class for errors raised by the domain/application core. Each concrete
 * error declares an envelope `code` and the HTTP `status` the inbound adapter
 * maps it to (see `errorHandler`). The core throws these; adapters translate.
 */
export abstract class DomainError extends Error {
  abstract readonly code: string;
  abstract readonly status: number;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends DomainError {
  readonly code = 'NOT_FOUND';
  readonly status = 404;
}

export class UnauthorizedError extends DomainError {
  readonly code = 'UNAUTHORIZED';
  readonly status = 401;
}

export class UnprocessableEntityError extends DomainError {
  readonly code = 'UNPROCESSABLE';
  readonly status = 422;
}
