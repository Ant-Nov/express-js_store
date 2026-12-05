// Libs
import * as argon2 from "argon2";
import crypto from 'crypto';
import { validationResult } from "express-validator";

// Models
import { User } from "../models/user.js";

// Constants
import { BASE_URL } from '../constants/env.js';

// Services
import { nodemailerTransporter } from '../services/mailer.js';

export const getLogin = async (req, res) => {
  res.render('login', {
    title: 'Login',
    cssLinks: ["/css/forms.css", "/css/auth.css"],
    errorMessage: req.flash('error'),
    oldInput: null,
  });
}

export const getSignUp = async (req, res) => {
  res.render('signup', {
    title: 'Sign Up',
    cssLinks: ["/css/forms.css", "/css/auth.css"],
    errorMessage: req.flash('error'),
    oldInput: null,
  });
}

export const getForgotPassword = async (req, res) => {
  res.render('forgot-password', {
    title: 'Forgot Password',
    cssLinks: ["/css/forms.css", "/css/auth.css"],
    errorMessage: req.flash('error'),
  });
}

export const getUpdatePassword = async (req, res) => {
  const resetToken = req.params?.token;

  if (!resetToken) return res.redirect('/auth/login');

  const user = await User.findOne({ resetToken });

  if (!user) {
    req.flash('error', 'Reset token is invalid.')

    return res.redirect(`/auth/update-password/${resetToken}`);
  }

  const isExpired = user.resetTokenExpirationDate <= Date.now();

  if (isExpired) {
    req.flash('error', 'Reset token has expired.')

    return res.redirect(`/auth/update-password/${resetToken}`);
  }

  res.render('update-password', {
    title: 'Update Password',
    cssLinks: ["/css/forms.css", "/css/auth.css"],
    errorMessage: req.flash('error'),
    token: resetToken,
  });
}

export const postLogin = async (req, res, next) => {
  const result = validationResult(req);
  const validationErrors = result.errors?.map(obj => obj.msg);

  if (validationErrors?.length) {
    return res.status(400).render('login', {
      title: 'Login',
      cssLinks: ["/css/forms.css", "/css/auth.css"],
      errorMessage: validationErrors,
      oldInput: req.body,
    })
  }

  const email = req.body?.email;
  const password = req.body?.password;

  const user = await User.findOne({ email });

  if (!user) {
    req.flash('error', 'User with this email doesn\'t exist.')

    return res.redirect('/auth/login');
  };

  const isTheSamePassword = await argon2.verify(user.password, password);

  if (!isTheSamePassword) {
    req.flash('error', 'Passsword is not correct')

    return res.redirect('/auth/login');
  }

  req.session.loggedUserId = user._id;

  req.session.save((err) => {
    if (err) next(err);

    res.redirect('/admin/products');
  });
}

export const postSignUp = async (req, res, next) => {
  const result = validationResult(req);
  const validationErrors = result.errors?.map(obj => obj.msg);

  if (validationErrors?.length) {
    return res.status(400).render('signup', {
    title: 'Sign Up',
    cssLinks: ["/css/forms.css", "/css/auth.css"],
    errorMessage: validationErrors,
    oldInput: req.body,
  });
  }

  const email = req.body?.email;
  const password = req.body?.password;
  const passwordHash = await argon2.hash(password);
  const newUser = new User({ fullName: 'New User', email, password: passwordHash, cart: { items: [] }});

  await newUser.save();

  req.session.loggedUserId = newUser._id;

  req.session.save(async (err) => {
    if (err) next(err);

    res.redirect('/admin/products');

    // try {
    //   await nodemailerTransporter.sendMail({
    //     from: 'Acme <onboarding@resend.dev>',
    //     to: '', // pretend this is an email of that user
    //     subject: 'New user',
    //     html: '<p>New user has been created.</p>'
    //   });
    // } catch (mailErr) {
    //   console.error('Failed to send signup notification email:', mailErr);
    // }
  });
}

export const postForgotPassword = async (req, res, next) => {
  const email = req.body?.email;

  const user = await User.findOne({ email });

  if (!user) {
    req.flash('error', 'There is no user with this email.');

    return res.redirect('/auth/forgot-password');
  };

  const pageUrl = `${BASE_URL}/auth/update-password/`;
  const token = crypto.randomBytes(32).toString('hex');
  const link = pageUrl + token;

  user.resetToken = token;
  user.resetTokenExpirationDate = Date.now() + 900000; // 15 mins

  await user.save();

  // try {
  //     await nodemailerTransporter.sendMail({
  //       from: 'Acme <onboarding@resend.dev>',
  //       to: '', // pretend this is an email of that user
  //       subject: 'Reset Password',
  //       html: `
  //         <p>Click the link below to reset your password</p>
  //         <a href="${link}">Reset Password</a>
  //       `
  //     });
  //   } catch (mailErr) {
  //     console.error('Failed to send signup notification email:', mailErr);
  //   }

  res.redirect('/auth/login');
}

export const postUpdatePassword = async (req, res, next) => {
  const resetToken = req.body?.token;

  if (!resetToken) return res.redirect('/auth/login');

  const user = await User.findOne({ resetToken });

  if (!user) {
    req.flash('error', 'Reset token is invalid.')

    return res.redirect(`/auth/update-password/${resetToken}`);
  }

  const isExpired = user.resetTokenExpirationDate <= Date.now();

  if (isExpired) {
    req.flash('error', 'Reset token has expired.')

    return res.redirect(`/auth/update-password/${resetToken}`);
  }

  const newPassword = req.body?.password;
  const passwordHash = await argon2.hash(newPassword);

  user.password = passwordHash;
  user.resetToken = '';
  user.resetTokenExpirationDate = '';

  await user.save();

  res.redirect('/auth/login');
}

export const postLogout = async (req, res, next) => {
  req.session.destroy(() => {
    res.redirect('/');
  })
}
