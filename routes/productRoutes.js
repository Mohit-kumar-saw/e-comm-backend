import express from 'express';
import * as productController from '../controllers/productController.js';
import { protect, restrictTo } from '../middlewares/authMiddleware.js';
import upload from '../utils/cloudinary.js';

const router = express.Router();

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProduct);

// Protected routes (Admin only for modifications)
router.post('/', protect, restrictTo('admin'), upload.single('image'), productController.createProduct);
router.patch('/:id', protect, restrictTo('admin'), upload.single('image'), productController.updateProduct);
router.delete('/:id', protect, restrictTo('admin'), productController.deleteProduct);

export default router;
