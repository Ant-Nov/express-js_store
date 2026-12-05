// Libs
import express from 'express';

// Controllers
import { handleWebhook } from '../controllers/webhook.js';

export const router = express.Router();

router.post('/', handleWebhook);
