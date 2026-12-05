// Libs
import express from 'express';
import { body } from 'express-validator';

// Controllers
import * as adminController from '../controllers/admin.js';

export const router = express.Router();

router.get('/add-product', adminController.getAddProduct);

router.post(
  '/add-product',
  body('title')
    .isLength({ min: 3 }).withMessage('Title should contain at least 3 characters'),
  body('description')
    .isLength({ min: 3 }).withMessage('Description should contain at least 3 characters'),
  body('price')
    .isFloat({ min: 0.01 }).withMessage('Price should be at least $0.01'),
  adminController.postAddProduct
);

router.get('/edit-product/:id', adminController.getEditProduct);

router.post(
  '/edit-product/:id',
  body('title')
    .isLength({ min: 3 }).withMessage('Title should contain at least 3 characters'),
  body('description')
    .isLength({ min: 3 }).withMessage('Description should contain at least 3 characters'),
  body('price')
    .isFloat({ min: 0.01 }).withMessage('Price should be at least $0.01'),
  adminController.postEditProduct
);

router.get('/products', adminController.getAdminProducts);
router.post('/delete-product/:id', adminController.postDeleteProduct)
router.post('/delete-cart-product/:id', adminController.postDeleteCartProduct)