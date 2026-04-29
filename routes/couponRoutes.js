import express from 'express';
import { 
    createCoupon, 
    getCoupons, 
    deleteCoupon, 
    validateCoupon 
} from '../controllers/couponController.js';
import { protect, restrictTo } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public route for checkout validation
router.post('/validate', validateCoupon);

// Admin routes
router.use(protect, restrictTo('admin'));
router.route('/').get(getCoupons).post(createCoupon);
router.route('/:id').delete(deleteCoupon);

export default router;
