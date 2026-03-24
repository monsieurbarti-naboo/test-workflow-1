import { ValueObject } from '../value-object.base';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface TenantIdProps { value: string; }

export class TenantId extends ValueObject<TenantIdProps> {
  get value(): string { return this.props.value; }

  static create(id: string): TenantId {
    if (!id || !UUID_REGEX.test(id)) {
      throw new Error(`Invalid tenant ID: "${id}"`);
    }
    return new TenantId({ value: id });
  }

  validate(): void {
    if (!this.props.value || !UUID_REGEX.test(this.props.value)) {
      throw new Error(`Invalid tenant ID: "${this.props.value}"`);
    }
  }
}
