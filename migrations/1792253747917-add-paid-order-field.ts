// Import your schemas here
import type { Connection } from 'mongoose'
import { orderSchema } from '../models/order';

export async function up (connection: Connection): Promise<void> {
  const Order = connection.model('Order', orderSchema);

  const result = await Order.updateMany(
    { isPaid: { $exists: true } },
    { $set: { isPaid: false } }
  );

  console.log(`Matched ${result.matchedCount} orders`);
}

export async function down (connection: Connection): Promise<void> {
  // Write migration here
}
