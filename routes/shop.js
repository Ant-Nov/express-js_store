// Libs
import express from 'express';

// Controllers
import * as shopController from '../controllers/shop.js';

// Middleware
import { isAuthenticated } from '../middleware/is-authenticated.js';

export const router = express.Router();

router.get('/', shopController.getIndex);
router.get('/cart', isAuthenticated, shopController.getCart);
router.post('/cart', isAuthenticated, shopController.postCart);
// router.get('/checkout', shopController.getCheckout);
router.get('/products', shopController.getProducts);
router.get('/products/:id', shopController.getProductDetails);
router.get('/orders', isAuthenticated, shopController.getOrders);
router.get('/orders/:orderId', isAuthenticated, shopController.getOrderInvoice);
router.post('/orders', isAuthenticated, shopController.postCreateOrder);