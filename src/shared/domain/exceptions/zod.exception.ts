import { ZodError } from 'zod';
import { ExceptionBase } from './exception.base';
import { EXCEPTION_CODES } from './exception.codes';

export class ZodException extends ExceptionBase {
  readonly code = EXCEPTION_CODES.ARGUMENT_INVALID;
  readonly fieldErrors: Record<string, string[]>;

  constructor(zodError: ZodError, correlationId?: string) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of zodError.issues) {
      const path = issue.path.join('.') || '_root';
      if (!fieldErrors[path]) fieldErrors[path] = [];
      fieldErrors[path].push(issue.message);
    }

    const summary = Object.entries(fieldErrors)
      .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
      .join('; ');

    super(`Validation failed: ${summary}`, undefined, { fieldErrors }, correlationId);
    this.fieldErrors = fieldErrors;
  }
}
