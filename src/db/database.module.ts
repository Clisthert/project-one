// src/db/database.module.ts
import { Global, Inject, Module, OnModuleDestroy } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { createDb } from './connection';
import { Kysely } from 'kysely';
import { DB } from './types';

export const DB_TOKEN = 'DB';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: DB_TOKEN,
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) =>
        createDb(cfg.get<string>('DATABASE_URL')!),
    },
  ],
  exports: [DB_TOKEN],
})
export class DatabaseModule implements OnModuleDestroy {
  constructor(@Inject(DB_TOKEN) private readonly db: Kysely<DB>) {}
  async onModuleDestroy() {
    await this.db.destroy();
  }
}
