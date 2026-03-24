import { AsyncLocalStorage } from 'async_hooks';
import { v4 as uuidv4 } from 'uuid';

interface RequestContextStore {
  correlationId: string;
}

export class AppRequestContext {
  private static readonly storage = new AsyncLocalStorage<RequestContextStore>();

  static run<T>(fn: () => T): T {
    return this.storage.run({ correlationId: uuidv4() }, fn);
  }

  static getCorrelationId(): string {
    return this.storage.getStore()?.correlationId ?? 'no-correlation-id';
  }

  static setCorrelationId(id: string): void {
    const store = this.storage.getStore();
    if (store) store.correlationId = id;
  }
}
