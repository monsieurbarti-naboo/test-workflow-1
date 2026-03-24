import { configSchema } from './config.schema';

describe('configSchema', () => {
  it('should accept valid config', () => {
    const result = configSchema.safeParse({
      NODE_ENV: 'development',
      PORT: '3000',
      MONGODB_URI: 'mongodb://localhost:27017/test',
      JWT_SECRET: 'a'.repeat(32),
    });
    expect(result.success).toBe(true);
  });

  it('should reject missing MONGODB_URI', () => {
    const result = configSchema.safeParse({
      JWT_SECRET: 'a'.repeat(32),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(i => i.path.includes('MONGODB_URI'))).toBe(true);
    }
  });

  it('should reject missing JWT_SECRET', () => {
    const result = configSchema.safeParse({
      MONGODB_URI: 'mongodb://localhost:27017/test',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(i => i.path.includes('JWT_SECRET'))).toBe(true);
    }
  });

  it('should reject JWT_SECRET shorter than 32 chars', () => {
    const result = configSchema.safeParse({
      MONGODB_URI: 'mongodb://localhost:27017/test',
      JWT_SECRET: 'short',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(i => i.path.includes('JWT_SECRET'))).toBe(true);
    }
  });

  it('should use defaults for optional fields', () => {
    const result = configSchema.safeParse({
      MONGODB_URI: 'mongodb://localhost:27017/test',
      JWT_SECRET: 'a'.repeat(32),
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.NODE_ENV).toBe('development');
      expect(result.data.PORT).toBe(3000);
      expect(result.data.JWT_EXPIRES_IN).toBe('7d');
    }
  });

  it('should reject invalid MONGODB_URI scheme', () => {
    const result = configSchema.safeParse({
      MONGODB_URI: 'http://localhost:27017/test',
      JWT_SECRET: 'a'.repeat(32),
    });
    expect(result.success).toBe(false);
  });

  it('should accept mongodb+srv:// URI', () => {
    const result = configSchema.safeParse({
      MONGODB_URI: 'mongodb+srv://cluster.example.net/test',
      JWT_SECRET: 'a'.repeat(32),
    });
    expect(result.success).toBe(true);
  });
});
