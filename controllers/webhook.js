// Libs
import Stripe from 'stripe';

// Models
import { Order } from '../models/order.js';
import { User } from '../models/user.js';

// Constants
import { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET } from '../constants/env.js';

const stripe = new Stripe(STRIPE_SECRET_KEY);

export const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  event.type === 'payment_su'

  switch (event.type) {
    case 'checkout.session.completed':
      const { orderId } = event.data.object?.metadata;
      const order = await Order.findById(orderId);

      order.status = 'paid';

      await order.save();
      await User.updateOne({ _id: order.userId }, { cart: { items: [] }});

      // fulfill order
      break;
    case 'checkout.session.expired':
      // handle expiration
      break;
  }

  res.json({ received: true });
};