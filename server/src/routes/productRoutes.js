import { Router } from 'express';
import * as products from '../controllers/productController.js';

const router = Router();

router.route('/').get(products.getProducts).post(products.createProduct);
router.get('/categories', products.getCategories); // must stay above /:id
router.route('/:id')
  .get(products.getProduct)
  .put(products.updateProduct)
  .delete(products.deleteProduct);

export default router;
