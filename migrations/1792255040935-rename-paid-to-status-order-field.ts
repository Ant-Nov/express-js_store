// Import your schemas here
import type { Connection } from 'mongoose'
import { orderSchema } from '../models/order';

export async function up (connection: Connection): Promise<void> {
  const orders = connection.model('Order', orderSchema).collection

  const result = await orders.updateMany(
    { status: { $exists: false } },           // makes it safe to re-run
    [
      { $set: { status: { $cond: [{ $eq: ['$isPaid', true] }, 'paid', 'pending'] } } },
      { $unset: 'isPaid' },
    ]
  )

  console.log(`Migrated ${result.modifiedCount} orders`)
}

export async function down (connection: Connection): Promise<void> {
  // Write migration here
}
