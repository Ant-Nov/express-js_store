// Libs
import mongoose from "mongoose";

// Utils
import '../utils/dns-fix.js';

// Constants
import { MONGODB_URI } from '../constants/env.js';

export async function connectToDatabase() {
  await mongoose.connect(MONGODB_URI, {dbName: 'shop'});
}