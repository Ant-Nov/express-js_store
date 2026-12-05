// Libs
import nodemailer from "nodemailer";

// Constants
import { RESEND_API_KEY } from '../constants/env.js';

// Create a transporter using SMTP
export const nodemailerTransporter = nodemailer.createTransport({
  host: "smtp.resend.com",
  port: 2465,
  secure: true,
  auth: {
    user: "resend",
    pass: RESEND_API_KEY,
  },
});