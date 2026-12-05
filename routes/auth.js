// Libs
import express from 'express';
import { body } from 'express-validator';

// Controllers
import * as authController from '../controllers/auth.js';

// Models
import { User } from '../models/user.js';

export const router = express.Router();

router.get('/signup', authController.getSignUp);
router.get('/login',authController.getLogin);
router.get('/forgot-password', authController.getForgotPassword);
router.get('/update-password/:token', authController.getUpdatePassword);

router.post(
  '/signup',
  body('email')
    .isEmail().withMessage('Invalid email')
    .custom(async value => {
      const user = await User.findOne({ email: value });

      if (user) {
        throw new Error('E-mail already in use');
      }

      return true;
    })
    .normalizeEmail(),
  body('password')
    .isLength(8).withMessage('Password should contain at least 8 characters')
    .isAlphanumeric().withMessage('Only alphanumeric characters are allowed in a password')
    .trim(),
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body?.password) {
        throw new Error('Confirmation Password is different');
      }

      return true;
    })
    .trim(),
  authController.postSignUp
);

router.post(
  '/login',
  body('email')
    .isEmail().withMessage('Invalid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password should contain at least 8 characters')
    .trim(),
  authController.postLogin
);

router.post('/forgot-password', authController.postForgotPassword);

router.post('/update-password', authController.postUpdatePassword);

router.post('/logout', authController.postLogout);