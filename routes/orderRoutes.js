import express from 'express';
import * as orderController from '../controllers/orderController.js';
import { protect, restrictTo } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Regular user routes
router.post('/', protect, orderController.createOrder);
router.get('/my-orders', protect, orderController.getMyOrders);
router.get('/:id', protect, (req, res, next) => {
    if (req.user.role === 'admin') {
        return orderController.getOrder(req, res, next);
    }
    return orderController.getMyOrder(req, res, next);
});
router.patch('/cancel/:id', protect, orderController.cancelOrder);

// Admin only routes
router.use(protect, restrictTo('admin'));
router.get('/', orderController.getAllOrders);
router.patch('/:id', orderController.updateOrderStatus);
router.delete('/:id', orderController.deleteOrder);

export default router;
