import Product from '../models/Product.js';
import StockMovement from '../models/StockMovement.js';
import { sendSuccess } from '../utils/respond.js';

const LOW_STOCK = { $expr: { $lte: ['$quantity', '$minStockLevel'] } };

export async function getStats(req, res) {
  const [[totals], lowStockCount, lowStockProducts, recentMovements] = await Promise.all([
    Product.aggregate([{
      $group: {
        _id: null,
        totalProducts: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
        inventoryValue: { $sum: { $multiply: ['$quantity', '$sellingPrice'] } },
      },
    }]),
    Product.countDocuments(LOW_STOCK),
    Product.find(LOW_STOCK).sort({ quantity: 1 }).limit(5),
    StockMovement.find().sort({ createdAt: -1 }).limit(5),
  ]);

  sendSuccess(res, {
    totalProducts: totals?.totalProducts ?? 0,
    totalQuantity: totals?.totalQuantity ?? 0,
    inventoryValue: totals?.inventoryValue ?? 0,
    lowStockCount,
    lowStockProducts,
    recentMovements,
  });
}
