export interface PaginatedQueryParams {
  limit: number;
  offset: number;
  orderBy?: { field: string; direction: 'asc' | 'desc' };
}

export interface Paginated<T> {
  data: T[];
  count: number;
  limit: number;
  offset: number;
}

export interface Repository<Entity> {
  insert(entity: Entity | Entity[]): Promise<void>;
  save(entity: Entity): Promise<void>;
  findOneById(id: string): Promise<Entity | null>;
  findAll(): Promise<Entity[]>;
  findAllPaginated(params: PaginatedQueryParams): Promise<Paginated<Entity>>;
  delete(entity: Entity): Promise<boolean>;
  transaction<T>(handler: () => Promise<T>): Promise<T>;
}
