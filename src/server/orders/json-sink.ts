import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DuplicateRefError, type OrderSink, type StoredOrder } from './types';

/** Development sink: appends orders to data/orders.json (gitignored). Not for production. */
export class JsonFileOrderSink implements OrderSink {
  readonly name = 'json-file';
  private chain: Promise<unknown> = Promise.resolve();

  constructor(private file = path.join(process.cwd(), 'data', 'orders.json')) {}

  private async readAll(): Promise<StoredOrder[]> {
    try {
      return JSON.parse(await fs.readFile(this.file, 'utf8')) as StoredOrder[];
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw e;
    }
  }

  insert(order: StoredOrder): Promise<void> {
    // Serialise writes so concurrent requests can't clobber each other.
    const run = this.chain.then(async () => {
      const all = await this.readAll();
      if (all.some((o) => o.ref === order.ref)) throw new DuplicateRefError();
      all.push(order);
      await fs.mkdir(path.dirname(this.file), { recursive: true });
      const tmp = this.file + '.tmp';
      await fs.writeFile(tmp, JSON.stringify(all, null, 2));
      await fs.rename(tmp, this.file);
    });
    this.chain = run.catch(() => {});
    return run;
  }

  async getByRef(ref: string): Promise<StoredOrder | null> {
    await this.chain;
    return (await this.readAll()).find((o) => o.ref === ref) ?? null;
  }
}
