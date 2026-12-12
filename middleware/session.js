// Libs
import session from 'express-session';
import MongoStore from 'connect-mongo'

// Constants
import { MONGODB_URI, SESSION_SECRET } from '../constants/env.js';

export const sessionMiddleware = session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: true,
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24, // 1 day, in milliseconds
  },
  store: MongoStore.create({
    mongoUrl: MONGODB_URI,
    dbName: 'shop',
    collectionName: 'sessions',
    stringify: false,
    ttl: 60 * 60 * 24, // 1 day, in seconds
  }),
});