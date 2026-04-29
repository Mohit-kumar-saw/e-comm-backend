import Cart from '../models/Cart.js';

// Get user's cart
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    
    if (!cart) {
      // If no cart exists, return an empty structure but don't create it in DB yet
      return res.status(200).json({
        status: 'success',
        data: { items: [] }
      });
    }

    res.status(200).json({
      status: 'success',
      data: cart
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};

// Add or update item in cart
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity, size, color } = req.body;
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      // Create new cart if it doesn't exist
      cart = await Cart.create({
        user: req.user._id,
        items: [{ product: productId, quantity: quantity || 1, size, color }]
      });
    } else {
      // Check if product already exists with SAME variants
      const itemIndex = cart.items.findIndex(p => 
        p.product.toString() === productId && 
        p.size === size && 
        p.color === color
      );

      if (itemIndex > -1) {
        // Increment quantity
        cart.items[itemIndex].quantity += (quantity || 1);
      } else {
        // Add new item
        cart.items.push({ product: productId, quantity: quantity || 1, size, color });
      }
      await cart.save();
    }

    // Populate and return
    await cart.populate('items.product');
    res.status(200).json({
      status: 'success',
      data: cart
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};

// Update item quantity
export const updateQuantity = async (req, res) => {
  try {
    const { productId, quantity, size, color } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ status: 'fail', message: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(p => 
      p.product.toString() === productId && 
      p.size === size && 
      p.color === color
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = quantity;
      await cart.save();
    } else {
      return res.status(404).json({ status: 'fail', message: 'Item not found in cart' });
    }

    await cart.populate('items.product');
    res.status(200).json({
      status: 'success',
      data: cart
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};

// Remove item from cart
export const removeItem = async (req, res) => {
  try {
    const { productId, size, color } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ status: 'fail', message: 'Cart not found' });
    }

    cart.items = cart.items.filter(p => 
      !(p.product.toString() === productId && p.size === size && p.color === color)
    );

    await cart.save();
    await cart.populate('items.product');
    
    res.status(200).json({
      status: 'success',
      data: cart
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};

// Merge guest cart with user cart
export const mergeCart = async (req, res) => {
  try {
    const { guestItems } = req.body; // Array of { productId, quantity, size, color }
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: guestItems });
    } else {
      guestItems.forEach(guestItem => {
        const itemIndex = cart.items.findIndex(p => 
          p.product.toString() === guestItem.productId && 
          p.size === guestItem.size && 
          p.color === guestItem.color
        );

        if (itemIndex > -1) {
          cart.items[itemIndex].quantity += guestItem.quantity;
        } else {
          cart.items.push({ 
            product: guestItem.productId, 
            quantity: guestItem.quantity, 
            size: guestItem.size, 
            color: guestItem.color 
          });
        }
      });
      await cart.save();
    }

    await cart.populate('items.product');
    res.status(200).json({
      status: 'success',
      data: cart
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};
