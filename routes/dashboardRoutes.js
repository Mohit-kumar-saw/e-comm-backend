import express from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { protect, restrictTo } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/stats').get(protect, restrictTo('admin'), getDashboardStats);

export default router;
