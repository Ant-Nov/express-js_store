// Libs
import express from 'express';
import path from 'path';
import crypto from 'crypto';
import serveStatic from 'serve-static';
import helmet from "helmet";

// Utils
import rootDir from './utils/root-dir.js';

// Constants
import { PORT, BASE_URL } from './constants/env.js';

// DB
import { connectToDatabase } from './database/db.js';

// Routes
import { router as adminRoutes } from './routes/admin.js';
import { router as shopRoutes } from './routes/shop.js';
import { router as authRoutes } from './routes/auth.js';
import { router as checkoutRoutes } from './routes/checkout.js';
import { router as webhookRoutes } from './routes/webhook.js';

// Middleware
import { isAuthenticated } from './middleware/is-authenticated.js';
import { flash } from './middleware/flash.js';
import { uploadImage } from './middleware/upload-image.js';
import { csrfSynchronisedProtection, setCsrfToken } from './middleware/csrf-token.js';
import { sessionMiddleware } from './middleware/session.js';
import { setUser } from './middleware/user.js';

// Controllers
import * as errorContoller from './controllers/error.js';

const app = express();

app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', path.join(rootDir, 'views'));

// Generate a fresh CSP nonce per request; must come before helmet()
app.use((req, res, next) => {
  res.locals.cspNonce = crypto.randomBytes(16).toString('base64');
  next();
});

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'script-src': [
          "'self'",
          (req, res) => `'nonce-${res.locals.cspNonce}'`,
          'https://js.stripe.com',
        ],
        'frame-src': [
          "'self'",
          'https://js.stripe.com',
          'https://hooks.stripe.com',
          'https://checkout.stripe.com',
        ],
        'connect-src': [
          "'self'",
          'https://api.stripe.com',
          'https://checkout.stripe.com',
        ],
        'img-src': ["'self'", 'data:', 'https://*.stripe.com'],
      },
    },
  })
);
app.use(sessionMiddleware);
app.use(flash);
app.use(express.urlencoded({ extended: false }));
app.use(uploadImage);
app.use(setUser);
app.use('/webhook', express.raw({ type: 'application/json' }), webhookRoutes); // ⚠️ webhook route must come before express.json()

app.use(csrfSynchronisedProtection);
app.use(setCsrfToken);

app.use('/assets/images', serveStatic(path.join(import.meta.dirname, 'assets', 'images')));
app.use(serveStatic(path.join(import.meta.dirname, 'public')));

app.use('/admin', isAuthenticated, adminRoutes);
app.use('/auth', authRoutes);
app.use(shopRoutes);
app.use(checkoutRoutes);

app.use(errorContoller.notFound);
app.use(errorContoller.errorHandler);

const start = async() => {
  try {
    await connectToDatabase();

    app.listen(PORT, () => console.log(`Listening on ${BASE_URL}`));
  } catch (e) {
    console.dir(e);
  }
}

start();