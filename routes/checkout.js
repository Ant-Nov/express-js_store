// Libs
import express from 'express';

// Controllers
import * as checkoutController from '../controllers/checkout.js';

// Middleware
import { isAuthenticated } from '../middleware/is-authenticated.js';

export const router = express.Router();

router.get('/checkout', isAuthenticated, checkoutController.getCheckoutPage);
router.post('/create-checkout-session', isAuthenticated, checkoutController.postCreateCheckoutSesion);
router.get('/return', isAuthenticated, checkoutController.getReturnPage);