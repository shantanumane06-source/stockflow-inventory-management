import mongoose from 'mongoose';
import Product from '../models/Product.js';
import StockMovement from '../models/StockMovement.js';
import { ApiError, sendSuccess } from '../utils/respond.js';

export async function changeStock(req, res) {
  const { type, quantity, reason } = req.body || {};
  if (!['IN', 'OUT'].includes(type)) throw new ApiError(400, 'Type must be IN or OUT');
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new ApiError(400, 'Quantity must be a whole number greater than zero');
  }
  if (typeof reason !== 'string' || !reason.trim()) throw new ApiError(400, 'Reason is required');

  let result;
  await mongoose.connection.transaction(async (session) => {
    const filter = { _id: req.params.id };
    if (type === 'OUT') filter.quantity = { $gte: quantity }; // check and subtract in one step

    const product = await Product.findOneAndUpdate(
      filter,
      { $inc: { quantity: type === 'IN' ? quantity : -quantity } },
      { returnDocument: 'after', session }
    );
    if (!product) {
      const existing = await Product.findById(req.params.id).session(session);
      if (!existing) throw new ApiError(404, 'Product not found');
      throw new ApiError(400, `Insufficient stock. Available: ${existing.quantity}`);
    }

    const newStock = product.quantity;
    const [movement] = await StockMovement.create([{
      productId: product._id,
      productName: product.name,
      sku: product.sku,
      type,
      quantity,
      reason,
      previousStock: type === 'IN' ? newStock - quantity : newStock + quantity,
      newStock,
    }], { session });
    result = { product, movement };
  });
  sendSuccess(res, result, 'Stock updated');
}

export async function getMovements(req, res) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const filter = req.query.productId ? { productId: String(req.query.productId) } : {};

  const [items, total] = await Promise.all([
    StockMovement.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    StockMovement.countDocuments(filter),
  ]);
  sendSuccess(res, { items, page, totalPages: Math.ceil(total / limit), total });
}
