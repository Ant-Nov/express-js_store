// Libs
import { validationResult } from 'express-validator';
import mongoose from 'mongoose';

// Models
import { Product } from '../models/product.js';

// Utils
import { removeFile } from '../utils/remove-file.js';
import { getPagination } from '../utils/get-pagination.js';

const PRODUCTS_PER_PAGE = 2;

export const getAdminProducts = async (req, res) => {
  const page = parseInt(req.query?.page);
  const isValidPageValue = !!page && page !== NaN;
  
  if (!isValidPageValue) return res.redirect('/admin/products?page=1');

  const filter = { userId: req.user?._id };
  const numberOfProducts = await Product.find(filter).countDocuments();
  const { pages, skip } = getPagination(page, numberOfProducts, PRODUCTS_PER_PAGE);

  const products = await Product.find(filter).skip(skip).limit(PRODUCTS_PER_PAGE);

  res.render('products', { title: 'Admin Products', isAdminProducts: true, products, pages, cssLinks: ["/css/product.css"] });
}

export const getAddProduct = (req, res, next) => {
  res.render('edit-product', {
    title: 'Add Product',
    product: null,
    cssLinks: ["/css/forms.css", "/css/product.css"],
    errorMessage: req.flash('error'),
    oldInput: null,
  });
}

export const getEditProduct = async (req, res, next) => {
  const id = req.params.id;
  const product = await Product.findOne({ _id: id, userId: req.user?._id });

  if (!product) return res.redirect('/admin/products');

  res.render('edit-product', {
    title: 'Edit Product',
    product,
    cssLinks: ["/css/forms.css", "/css/product.css"],
    errorMessage: req.flash('error'),
  });
}

export const postAddProduct = async (req, res, next) => {
  const imageUrl = req.file && `assets/images/${req.file.filename}`;
  const result = validationResult(req);
  const validationErrors = result.errors?.map(obj => obj.msg);

  if (!imageUrl) {
    validationErrors.push('Attached file has invalid format or empty.');
  }

  if (validationErrors?.length) {
    return res.status(422).render('edit-product', {
      title: 'Add Product',
      product: { ...req.body, imageUrl: null },
      cssLinks: ["/css/forms.css", "/css/product.css"],
      errorMessage: validationErrors,
    });
  }

  const { title, description, price } = req.body;

  const product = new Product({ title, imageUrl, description, price, userId: req.user});
  await product.save();

  res.redirect('/admin/products');
}

export const postEditProduct = async (req, res, next) => {
  const imageUrl = req.file && `assets/images/${req.file.filename}`;
  const result = validationResult(req);
  const validationErrors = result.errors?.map(obj => obj.msg);
  const id = req.params.id;

  if (validationErrors?.length) {
    return res.status(422).render('edit-product', {
      title: 'Edit Product',
      product: { ...req.body, imageUrl: null, _id: id },
      cssLinks: ["/css/forms.css", "/css/product.css"],
      errorMessage: validationErrors,
    })
  }

  const product = await Product.findOne({ _id: id, userId:  req.user?._id });

  if (!product) {
    return next(new Error('Product doesn\'t exist or a user isn\'t authorized to edit it.'));
  }

  const payload = req.body;

  product.title = payload.title;
  product.description = payload.description;
  product.price = payload.price;

  if (imageUrl) {
    await removeFile(product.imageUrl);
    product.imageUrl = imageUrl;
  }

  await product.save({ validateBeforeSave: true });

  res.redirect('/admin/products');
}

export const postDeleteProduct = async (req, res, next) => {
  const productId = req.params.id;
  const product = await Product.findOne({ _id: productId, userId: req.user?._id })

  if (product) {
    await mongoose.connection.transaction(async (session) => {
      await product.deleteOne({ session });
      await req.user.removeFromCart(productId, session);
    });

    await removeFile(product.imageUrl);
  }

  res.redirect('/admin/products');
}

export const postDeleteCartProduct = async (req, res, next) => {
  const cartItemProductId = req.params.id;

  await req.user.removeFromCart(cartItemProductId);

  res.redirect('/cart');
}

