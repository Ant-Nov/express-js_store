// Libs
import { Resend } from 'resend';

// Constants
import { RESEND_API_KEY } from '../constants/env.js';

export const resend = new Resend(RESEND_API_KEY);