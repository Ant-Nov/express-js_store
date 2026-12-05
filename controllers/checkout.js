import { Order } from '../models/order.js';
import Stripe from 'stripe';
import { BASE_URL, STRIPE_PUBLISHABLE_KEY, STRIPE_SECRET_KEY } from '../constants/env.js';

const stripe = new Stripe(STRIPE_SECRET_KEY);

export const getCheckoutPage = (req, res) => {
  res.render('checkout', { stripePublishableKey: STRIPE_PUBLISHABLE_KEY });
};

// Create checkout session
export const postCreateCheckoutSesion = async (req, res) => {
  const order = await Order.findOne({ userId: req.user?._id, status: 'pending' });

  const session = await stripe.checkout.sessions.create({
    ui_mode: 'embedded_page',
    metadata: { orderId: order._id.toString() },
    line_items: order.products.map(product =>
    ({
      price_data: {
        currency: 'usd',
        product_data: { name: product.title },
        unit_amount: product.price * 100, // converting to cents as required by stripe
      },
      quantity: product.amount,
    })),
    mode: 'payment',
    return_url: `${BASE_URL}/return?session_id={CHECKOUT_SESSION_ID}`,
  });

  res.json({ clientSecret: session.client_secret });
};

// Return page
export const getReturnPage = async (req, res) => {
  const session = await stripe.checkout.sessions.retrieve(req.query.session_id);
  
  res.render('return', { status: session.status });
};