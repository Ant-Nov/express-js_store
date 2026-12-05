// Libs
import { ObjectId } from "mongodb";
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    imageUrl: String,
    price: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    userId: {
      type: ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    statics: {
      async findManyByIds(ids) {
        if (!ids?.length) return [];

        try {
          return await this.find({ _id: { $in: ids } });
        } catch(e) {
          return [];
        }
      }
    }
  }
);

export const Product = mongoose.model('Product', productSchema);