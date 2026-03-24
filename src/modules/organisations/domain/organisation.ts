import { Entity } from '@shared/domain/entity.base';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface OrganisationProps {
  name: string;
  slug: string;
}

export class Organisation extends Entity<OrganisationProps> {
  static create(
    props: { name: string; slug: string },
    id?: string,
    createdAt?: Date,
    updatedAt?: Date,
  ): Organisation {
    const org = new Organisation({ ...props }, id, createdAt, updatedAt);
    org.validate();
    return org;
  }

  private validate(): void {
    const trimmed = this.props.name.trim();
    if (!trimmed || trimmed.length === 0) {
      throw new Error('Organisation name cannot be empty');
    }
    if (trimmed.length > 100) {
      throw new Error('Organisation name cannot exceed 100 characters');
    }
    if (!SLUG_REGEX.test(this.props.slug)) {
      throw new Error(`Invalid slug format: "${this.props.slug}"`);
    }
  }

  updateName(name: string): void {
    (this.props as OrganisationProps).name = name;
    this.validate();
    (this as any)._updatedAt = new Date();
  }

  updateSlug(slug: string): void {
    (this.props as OrganisationProps).slug = slug;
    this.validate();
    (this as any)._updatedAt = new Date();
  }
}
