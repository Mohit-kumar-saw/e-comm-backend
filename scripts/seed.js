import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Product from '../models/Product.js';
import connectDB from '../utils/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: './.env' });

const seedProducts = async () => {
    try {
        await connectDB();

        // Clear existing products
        await Product.deleteMany();
        console.log('🗑️ Existing products cleared');

        // Read data.json from frontend
        const dataPath = path.join(__dirname, '../../frontend/app/data.json');
        const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

        const productsToSeed = data.products.map(p => {
            const gender = p.categorySlug === 'womens' ? 'female' : (p.categorySlug === 'men' ? 'male' : 'unisex');
            const tags = ['artisanal', 'premium', p.categorySlug];
            if (p.isNewArrival) tags.push('new arrival');

            return {
                name: p.name,
                slug: p.slug,
                price: p.price,
                category: p.categorySlug === 'womens' ? 'women' : p.categorySlug,
                gender,
                tags,
                description: p.description,
                image: p.image,
                isFeatured: p.isNewArrival || false,
                stock: 50
            };
        });

        await Product.insertMany(productsToSeed);
        console.log(`✅ ${productsToSeed.length} Products seeded successfully!`);

        process.exit();
    } catch (err) {
        console.error(`❌ Seeding Error: ${err.message}`);
        process.exit(1);
    }
};

seedProducts();
