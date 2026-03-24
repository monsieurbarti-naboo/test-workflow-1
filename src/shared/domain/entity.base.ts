import { v4 as uuidv4 } from 'uuid';

export interface BaseEntityProps {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export abstract class Entity<Props> {
  private readonly _id: string;
  private readonly _createdAt: Date;
  private _updatedAt: Date;
  protected readonly props: Props;

  protected constructor(props: Props, id?: string, createdAt?: Date, updatedAt?: Date) {
    this._id = id ?? uuidv4();
    this._createdAt = createdAt ?? new Date();
    this._updatedAt = updatedAt ?? new Date();
    this.props = props;
  }

  get id(): string { return this._id; }
  get createdAt(): Date { return this._createdAt; }
  get updatedAt(): Date { return this._updatedAt; }

  protected markUpdated(): void {
    this._updatedAt = new Date();
  }

  protected setProp<K extends keyof Props>(key: K, value: Props[K]): void {
    (this.props as Props)[key] = value;
  }

  getProps(): Readonly<Props & BaseEntityProps> {
    return Object.freeze({
      ...this.props,
      id: this._id,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    });
  }

  equals(other: Entity<Props>): boolean {
    return this._id === other._id;
  }
}
