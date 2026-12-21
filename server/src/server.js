import app from './app.js';
import connectDB from './config/db.js';
import Product from './models/Product.js';
import StockMovement from './models/StockMovement.js';

try {
  await connectDB();
  await Promise.all([Product.init(), StockMovement.init()]); // builds the unique SKU index
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
} catch (error) {
  console.error('Startup failed:', error.message);
  process.exit(1);
}
