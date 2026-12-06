// Libs
import mongoose from "mongoose";

// Utils
import '../utils/dns-fix.js';

// Constants
import { MONGODB_URI, RESET_DB_ON_START } from '../constants/env.js';

export async function connectToDatabase() {
  await mongoose.connect(MONGODB_URI, {dbName: 'shop'});

  if (RESET_DB_ON_START) {
    // deleteMany (not dropDatabase) so indexes survive, e.g. the sessions TTL index
    const collections = await mongoose.connection.db.collections();
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
    console.log(`RESET_DB_ON_START: cleared ${collections.length} collection(s)`);
  }
}