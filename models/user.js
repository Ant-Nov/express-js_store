// Libs
import { ObjectId } from "mongodb";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    resetToken: String,
    resetTokenExpirationDate: String,
    password: {
      type: String,
      required: true,
    },
    cart: {
      items: [{
        productId: {
          type: ObjectId,
          ref: 'Product',
          required: true,
        },
        amount: {
          type: Number,
          required: true,
        },
      }]
    }
  },
  {
    methods: {
      async addToCart(product) {
        if (!this || !product) return;

        const userCart = typeof this.cart === 'object' ? this.cart : { items: [] };
        const newCartItems = [...userCart.items];

        const cartProductI = newCartItems.findIndex(cartItem => cartItem.productId.toString() === product._id.toString());

        cartProductI >= 0 ? newCartItems[cartProductI].amount += 1 : newCartItems.push({productId: product._id, amount: 1});

        this.cart.items = newCartItems;
        return await this.save();
      },
      async removeFromCart(cartItemProductId, session = null) {
        const cartItems = this.cart.items;

        if (!cartItems?.length) return null;

        this.cart.items = cartItems.filter(item => item.productId.toString() !== cartItemProductId.toString());

        return await this.save(session ? { session } : {});
      },
      async clearUserCart(session = null) {
        this.cart.items = [];

        return await this.save(session ? { session } : {});
      }
    }
  }
);

export const User = mongoose.model('User', userSchema);
