import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'A product must have a name'],
        trim: true,
        unique: true
    },
    slug: String,
    price: {
        type: Number,
        required: [true, 'A product must have a price']
    },
    category: {
        type: String,
        required: [true, 'A product must have a category'],
        enum: ['men', 'women', 'sneakers', 'brogues', 'loafers', 'mules']
    },
    gender: {
        type: String,
        required: [true, 'A product must have a target gender'],
        enum: ['male', 'female', 'unisex'],
        default: 'unisex'
    },
    tags: [String],
    stock: {
        type: Number,
        default: 0
    },
    description: {
        type: String,
        trim: true
    },
    image: {
        type: String,
        required: [true, 'A product must have an image']
    },
    isFeatured: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
