import { Router } from 'express';
import { changeStock, getMovements } from '../controllers/stockController.js';

const router = Router();
router.patch('/products/:id/stock', changeStock);
router.get('/stock-movements', getMovements);
export default router;
