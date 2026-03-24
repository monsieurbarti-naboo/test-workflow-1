import { Entity } from './entity.base';

export abstract class AggregateRoot<Props> extends Entity<Props> {
  private _domainEvents: Array<{ type: string; payload: unknown }> = [];

  protected addDomainEvent(event: { type: string; payload: unknown }): void {
    this._domainEvents.push(event);
  }

  clearDomainEvents(): Array<{ type: string; payload: unknown }> {
    const events = [...this._domainEvents];
    this._domainEvents = [];
    return events;
  }
}
