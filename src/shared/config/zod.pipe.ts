import { PipeTransform, BadRequestException } from '@nestjs/common';
import { ZodSchema, ZodError } from 'zod';
import { ZodException } from '@shared/domain/exceptions/zod.exception';

export class ZodPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodSchema<T>) {}

  transform(value: unknown): T {
    try {
      return this.schema.parse(value);
    } catch (error: unknown) {
      if (error instanceof ZodError) {
        const zodException = new ZodException(error);
        throw new BadRequestException({
          message: zodException.message,
          errors: zodException.fieldErrors,
        });
      }
      throw error;
    }
  }
}
