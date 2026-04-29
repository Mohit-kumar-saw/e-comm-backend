import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

export const getDashboardStats = async (req, res) => {
  try {
    // 1. Total Revenue (all non-cancelled orders)
    const revenueData = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueData.length > 0 ? revenueData[0].total : 0;

    // 2. Total Products
    const totalProducts = await Product.countDocuments();

    // 3. Active Orders (pending, processing, shipped)
    const activeOrders = await Order.countDocuments({
      status: { $in: ['pending', 'processing', 'shipped'] }
    });

    // 4. Total Customers
    const totalCustomers = await User.countDocuments({ role: 'user' });

    // 5. Sales Data for Graph (Last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const salesHistory = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    // Format sales history to ensure all 7 days are present
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayData = salesHistory.find(item => item._id === dateStr);
      last7Days.push({
        date: dateStr,
        name: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        revenue: dayData ? dayData.revenue : 0
      });
    }

    res.status(200).json({
      success: true,
      stats: {
        totalRevenue,
        totalProducts,
        activeOrders,
        totalCustomers
      },
      salesHistory: last7Days
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
