import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';

dotenv.config();

const users = [
  {
    name: 'Admin User',
    email: 'admin@Rangeela.com',
    password: 'password123',
    role: 'admin'
  },
  {
    name: 'Aman Varma',
    email: 'aman@example.com',
    password: 'password123',
    role: 'user'
  }
];

const products = [
  {
    name: 'Bori बोम्बर Sneakers',
    price: 6490,
    category: 'sneakers',
    stock: 25,
    description: 'Ultra-rare artisanal sneakers with hand-embroidered panels.',
    image: '/images/sneaker_product_1_1777449355597.png',
    isFeatured: true
  },
  {
    name: 'Jaipur Jutti Loafers',
    price: 4200,
    category: 'loafers',
    stock: 15,
    description: 'Traditional Jaipur craftsmanship meets modern luxury.',
    image: '/images/totem_sneaker_1777451633097.png',
    isFeatured: false
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB for seeding...');

    // Clear existing
    await User.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();
    console.log('Cleared existing data.');

    // Seed Users
    const createdUsers = await User.create(users);
    console.log('Seeded Users.');

    // Seed Products
    const createdProducts = await Product.create(products);
    console.log('Seeded Products.');

    // Seed an Order
    await Order.create({
      user: createdUsers[1]._id,
      items: [{
        product: createdProducts[0]._id,
        quantity: 1,
        price: 6490
      }],
      totalPrice: 6490,
      status: 'processing',
      isPaid: true,
      paidAt: new Date()
    });
    console.log('Seeded initial Order.');

    console.log('--- SEEDING COMPLETE ---');
    process.exit();
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seedDB();
