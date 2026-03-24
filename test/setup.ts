import { MongooseModule } from '@nestjs/mongoose';

export const TEST_DB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/naboo-test';

export const TestDatabaseModule = MongooseModule.forRoot(TEST_DB_URI);
