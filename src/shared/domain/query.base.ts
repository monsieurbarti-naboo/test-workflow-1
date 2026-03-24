export class QueryBase {}

export class PaginatedQueryBase extends QueryBase {
  limit: number;
  offset: number;

  constructor(props: { limit?: number; offset?: number }) {
    super();
    this.limit = props.limit ?? 20;
    this.offset = props.offset ?? 0;
  }
}
