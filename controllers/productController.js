import Product from '../models/Product.js';

export const getAllProducts = async (req, res) => {
    try {
        // 1) Filtering
        const queryObj = { ...req.query };
        const excludedFields = ['page', 'sort', 'limit', 'fields', 'search'];
        excludedFields.forEach(el => delete queryObj[el]);

        // Advanced filtering for price (e.g., price[gte]=500)
        let queryStr = JSON.stringify(queryObj);
        queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);
        
        let query = Product.find(JSON.parse(queryStr));

        // 2) Search
        if (req.query.search) {
            const searchRegex = new RegExp(req.query.search, 'i');
            query = query.find({
                $or: [
                    { name: searchRegex },
                    { description: searchRegex },
                    { category: searchRegex }
                ]
            });
        }

        // 3) Sorting
        if (req.query.sort) {
            const sortBy = req.query.sort.split(',').join(' ');
            query = query.sort(sortBy);
        } else {
            query = query.sort('-createdAt');
        }

        const products = await query;
        res.status(200).json({ status: 'success', results: products.length, data: { products } });
    } catch (err) {
        res.status(404).json({ status: 'fail', message: err.message });
    }
};

export const createProduct = async (req, res) => {
    try {
        const productData = { ...req.body };

        // If an image was uploaded via Cloudinary
        if (req.file) {
            productData.image = req.file.path;
        }

        // Handle tags if sent as string
        if (typeof productData.tags === 'string') {
            productData.tags = productData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
        }

        const newProduct = await Product.create(productData);
        res.status(201).json({ status: 'success', data: { product: newProduct } });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};

export const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        res.status(200).json({ status: 'success', data: { product } });
    } catch (err) {
        res.status(404).json({ status: 'fail', message: 'Product not found' });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const updateData = { ...req.body };

        // If a new image was uploaded via Cloudinary
        if (req.file) {
            updateData.image = req.file.path;
        }

        // Handle tags if sent as string
        if (typeof updateData.tags === 'string') {
            updateData.tags = updateData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
        }

        const product = await Product.findByIdAndUpdate(req.params.id, updateData, { 
            new: true, 
            runValidators: true 
        });

        if (!product) {
            return res.status(404).json({ status: 'fail', message: 'Product not found' });
        }

        res.status(200).json({ status: 'success', data: { product } });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.status(204).json({ status: 'success', data: null });
    } catch (err) {
        res.status(404).json({ status: 'fail', message: err.message });
    }
};
