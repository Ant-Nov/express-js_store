// Libs
import mongoose from 'mongoose';
// import path from 'path';
// import { PDFDocument } from 'pdfkit';

// Models
import { Product } from '../models/product.js';
import { Order } from '../models/order.js';

// Utils
// import rootDir from '../utils/root-dir.js';
import { generateInvoice } from '../utils/generate-invoice.js';
import { getPagination } from '../utils/get-pagination.js';

const PRODUCTS_PER_PAGE = 2;

export const getIndex = (req, res) => {
  res.render('index', { title: 'Home' });
};

export const getProducts = async (req, res) => {
  const page = parseInt(req.query?.page);
  const isValidPageValue = !!page && page !== NaN;
  
  if (!isValidPageValue) return res.redirect('/products?page=1');

  const numberOfProducts = await Product.countDocuments();
  const { pages, skip } = getPagination(page, numberOfProducts, PRODUCTS_PER_PAGE);

  const products = await Product.find().skip(skip).limit(PRODUCTS_PER_PAGE);

  res.render('products', { isAdminProducts: false, products, title: 'Products', pages, cssLinks: ["/css/product.css"] });
}

export const getProductDetails = async (req, res) => {
  const id = req.params.id;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.redirect('/');
  }
  
  const product = await Product.findById(id);

  if (!product) {
    return res.redirect('/');
  } else {
    res.render('product-details', { title: product.title, product });
  }
}

export const getCart = async (req, res) => {
  const cartItems = req.user?.cart?.items || [];
  let cartProducts = [];

  if (cartItems?.length) {
    const cartItemsIds = cartItems.map(item => item.productId);
    const products = await Product.findManyByIds(cartItemsIds);
  
    cartProducts = products.map(product => ({
      ...product.toObject(), amount: cartItems.find(item => item.productId?.toString() === product._id?.toString())?.amount
    }));
  }

  res.render('cart', { title: 'Cart', products: cartProducts });
}

export const getOrders = async (req, res) => {
  const orders = await Order.getUserPaidOrders(req.user?._id);

  res.render('orders', { title: 'Orders', orders, cssLinks: ["/css/orders.css"] });
}

export const getCheckout = (req, res) => {
  res.render('checkout', { title: 'Checkout' });
}

export const getOrderInvoice = async (req, res, next) => {
  const orderId = req.params?.orderId;
  const order = await Order.findById(orderId);
  
  if (!order) return next(new Error('Order doen\'t exist'));

  const isUserOrder = order.userId?.toString() === req.session.loggedUserId.toString();

  if (!isUserOrder) return next(new Error('Unathorized access'));

  const fileName = 'Invoice-' + orderId + '.pdf';
  
  // ---- using PDFKit
  generateInvoice(res, fileName, order);
}

export const postCart = async (req, res, next) => {
  const productId = req.body.id;
  const product = await Product.findById(productId);
  await req.user.addToCart(product);

  res.redirect('/cart');
}

export const postCreateOrder = async (req, res) => {
  const cartItems = req.user.cart.items || [];
  const cartItemsIds = cartItems.map(item => item.productId);
  const products = await Product.findManyByIds(cartItemsIds);

  const cartProducts = products.map(product => ({
    ...product.toObject(), amount: cartItems.find(item => item.productId?.toString() === product._id?.toString())?.amount
  }));

  let order = await Order.findOne({ status: 'pending', userId: req.user?._id });

  if (!order) {
    order = new Order({ userId: req.user._id, products: cartProducts });
  } else {
    order.products = cartProducts;
  }

  await order.save();

  res.redirect('/checkout');
}