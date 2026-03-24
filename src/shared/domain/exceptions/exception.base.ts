export interface SerializedException {
  message: string;
  code: string;
  correlationId: string;
  stack?: string;
  cause?: string;
  metadata?: Record<string, unknown>;
}

export abstract class ExceptionBase extends Error {
  abstract code: string;
  readonly correlationId: string;
  readonly metadata?: Record<string, unknown>;

  constructor(
    message: string,
    cause?: Error,
    metadata?: Record<string, unknown>,
    correlationId?: string,
  ) {
    super(message);
    this.name = this.constructor.name;
    this.metadata = metadata;
    this.correlationId = correlationId ?? 'no-correlation-id';
    if (cause) {
      this.stack = `${this.stack}\nCaused by: ${cause.stack}`;
    }
  }

  toJSON(): SerializedException {
    return {
      message: this.message,
      code: this.code,
      correlationId: this.correlationId,
      metadata: this.metadata,
    };
  }
}
