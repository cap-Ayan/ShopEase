const { Schema, model } = require('mongoose');

const productSchema = new Schema({


  title: {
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
  category: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  rating: {
    rate: {
      type: Number,

    },
    count: {
      type: Number,

    }
  },
  discountPercentage: {
    type: Number,
    default: 0,
  },
  discountEndTime: {
    type: Date,
    default: null,
  },
  quantity: {
    type: Number,
    default: 2,
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },



});

// Add indexes for better query performance
productSchema.index({ createdBy: 1 });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });

const Product = model('Product', productSchema);

module.exports = Product;