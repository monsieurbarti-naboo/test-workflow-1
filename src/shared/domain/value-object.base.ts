export abstract class ValueObject<Props> {
  protected readonly props: Readonly<Props>;

  constructor(props: Props) {
    this.props = Object.freeze(props);
    this.validate();
  }

  abstract validate(): void;

  equals(other: ValueObject<Props>): boolean {
    return JSON.stringify(this.props) === JSON.stringify(other.props);
  }

  getProps(): Readonly<Props> {
    return this.props;
  }
}
