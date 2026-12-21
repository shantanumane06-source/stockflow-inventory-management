import mongoose from 'mongoose';

const wholeNumber = {
  type: Number,
  default: 0,
  min: [0, '{PATH} cannot be negative'],
  validate: { validator: Number.isInteger, message: '{PATH} must be a whole number' },
};
const price = { type: Number, default: 0, min: [0, '{PATH} cannot be negative'] };
const text = { type: String, trim: true, default: '' };

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    category: text,
    description: text,
    unit: { ...text, default: 'pcs' },
    purchasePrice: price,
    sellingPrice: price,
    quantity: wholeNumber,
    minStockLevel: wholeNumber,
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
