// Libs
import { ObjectId } from "mongodb";
import mongoose from "mongoose";

export const orderSchema = new mongoose.Schema(
  {
    products: [{
      title: {
        type: String,
        required: true,
      },
      imageUrl: {
        type: String,
        required: true,
      },
      price: {
        type: Number,
        required: true,
      },
      description: {
        type: String,
        required: true,
      },
      amount: {
        type: Number,
        required: true,
      }
    }],
    userId: {
      type: ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['cancelled', 'pending', 'paid'],
      default: 'pending',
      required: true,
    }
  },
  {
    statics: {
      async getUserPaidOrders(userId) {
        if (!userId) return [];

        return await this.find({ userId, status: 'paid' });
      }
    },
  }
);

export const Order = mongoose.model('Order', orderSchema);