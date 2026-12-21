import mongoose from 'mongoose';
import Product from '../models/Product.js';
import StockMovement from '../models/StockMovement.js';
import { ApiError, sendSuccess } from '../utils/respond.js';

// quantity is left out on purpose: after creation only stock movements may change it
const EDITABLE = ['name', 'sku', 'category', 'description', 'unit',
  'purchasePrice', 'sellingPrice', 'minStockLevel'];

const pick = (body = {}, fields) =>
  Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function findProduct(id) {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, 'Product not found');
  return product;
}

export async function createProduct(req, res) {
  let product;
  // Product and its opening-stock record are saved together, or not at all
  await mongoose.connection.transaction(async (session) => {
    [product] = await Product.create([pick(req.body, [...EDITABLE, 'quantity'])], { session });
    if (product.quantity > 0) {
      await StockMovement.create([{
        productId: product._id,
        productName: product.name,
        sku: product.sku,
        type: 'IN',
        quantity: product.quantity,
        reason: 'Opening stock',
        previousStock: 0,
        newStock: product.quantity,
      }], { session });
    }
  });
  sendSuccess(res, product, 'Product created', 201);
}

export async function getProducts(req, res) {
  const { search, category, lowStock } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

  const filter = {};
  if (search) {
    const pattern = new RegExp(escapeRegex(String(search)), 'i');
    filter.$or = [{ name: pattern }, { sku: pattern }];
  }
  if (category) filter.category = String(category);
  if (lowStock === 'true') filter.$expr = { $lte: ['$quantity', '$minStockLevel'] };

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  sendSuccess(res, { items, page, totalPages: Math.ceil(total / limit), total });
}

export async function getCategories(req, res) {
  const categories = await Product.distinct('category', { category: { $ne: '' } });
  sendSuccess(res, categories.sort());
}

export async function getProduct(req, res) {
  sendSuccess(res, await findProduct(req.params.id));
}

export async function updateProduct(req, res) {
  const product = await findProduct(req.params.id);
  product.set(pick(req.body, EDITABLE));
  await product.save();
  sendSuccess(res, product, 'Product updated');
}

export async function deleteProduct(req, res) {
  const product = await findProduct(req.params.id);
  await product.deleteOne();
  sendSuccess(res, null, 'Product deleted');
}
