import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Insertable, Kysely } from 'kysely';
import type { DB } from '../db/types';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { DB_TOKEN } from 'src/db/database.module';

@Injectable()
export class ProductsService {
  constructor(@Inject(DB_TOKEN) private readonly db: Kysely<DB>) {}

  list({ q, limit, offset }: { q?: string; limit: number; offset: number }) {
    let qb = this.db.selectFrom('products').selectAll();

    if (q) {
      qb = qb.where((eb) =>
        eb.or([
          eb('products.name', 'ilike', `%${q}%`),
          eb('products.description', 'ilike', `%${q}%`),
          eb('products.type', 'ilike', `%${q}%`),
        ]),
      );
    }

    return qb
      .orderBy((eb) => eb.ref('products.created_at'), 'desc')
      .limit(limit)
      .offset(offset)
      .execute();
  }

  async get(id: string) {
    const row = await this.db
      .selectFrom('products')
      .selectAll()
      .where('products.id', '=', id)
      .executeTakeFirst();
    if (!row) throw new NotFoundException('Product not found');
    return row;
  }

  async create(dto: CreateProductDto) {
    const values: Insertable<DB['products']> = {
      name: dto.name,
      description: dto.description ?? null,
      type: dto.type ?? null,
      price: dto.price.toFixed(2),
    };
    const inserted = await this.db
      .insertInto('products')
      .values(values)
      .returningAll()
      .executeTakeFirst();
    return inserted!;
  }

  async update(id: string, dto: UpdateProductDto) {
    const payload: Record<string, any> = { ...dto };
    if (dto.price !== undefined) payload.price = dto.price.toFixed(2);

    const updated = await this.db
      .updateTable('products')
      .set(payload)
      .where('products.id', '=', id)
      .returningAll()
      .executeTakeFirst();

    if (!updated) throw new NotFoundException('Product not found');
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.db
      .deleteFrom('products')
      .where('products.id', '=', id)
      .returningAll()
      .executeTakeFirst();
    if (!deleted) throw new NotFoundException('Product not found');
    return deleted;
  }
}
