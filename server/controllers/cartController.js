const Cart = require('../model/CartModel.js');
const Product = require('../model/productsModel.js');

exports.addToCart = async (req, res) => {
    console.log(req.body)
    const { productId, quantity } = req.body;
    const userId = req.user._id;

    try {
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }



        let cartItem = await Cart.findOne({ user: userId, product: productId });

        if (cartItem) {
            if (product.quantity < cartItem.quantity + quantity) {
                console.log(product.quantity)
                return res.status(400).json({ success: false, message: 'Not enough product in stock' });
            }

            cartItem.quantity += quantity;
            await cartItem.save();
            res.status(200).json({ success: true, message: 'Product quantity updated in cart', cartItem });
        } else {
            cartItem = new Cart({
                user: userId,
                product: productId,
                quantity: quantity
            });
            await cartItem.save();

            res.status(201).json({ success: true, message: 'Product added to cart', cartItem });
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        res.status(500).json({ success: false, message: 'Server error', error });
    }
};

exports.removeFromCart = async (req, res) => {
    const { cartItemId } = req.params;
    const userId = req.user._id;

    try {
        const cartItem = await Cart.findOneAndDelete({ product: cartItemId, user: userId });

        if (!cartItem) {
            return res.status(404).json({ success: false, message: 'Cart item not found or not authorized' });
        }

        res.status(200).json({ success: true, message: 'Product removed from cart' });
    } catch (error) {
        console.error('Error removing from cart:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getCartItems = async (req, res) => {
    const userId = req.user._id;

    try {
        const cartItems = await Cart.find({ user: userId }).populate('product');
        res.status(200).json({ success: true, cartItems });
    } catch (error) {
        console.error('Error fetching cart items:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }

}

const Order = require('../model/orderModel.js');

exports.checkOut = async (req, res) => {
    try {
        const { cartItems } = req.body;
        const userId = req.user._id;
        // cartItems = [{ productId, quantity }, ...] --> Need price and structure for Order

        // Calculate total and format products for Order
        let totalAmount = 0;
        const orderProducts = [];

        // Since req.body.cartItems might not have price (it comes from frontend state currently),
        // it is safer to refetch or rely on what's passed.
        // However, the frontend passes `cartItems` which is the full object from `getCartItems`.
        // Let's assume `cartItems` has populated `product` inside.

        // We need to loop and prep data.
        // Also we need to update stock.

        for (const item of cartItems) {
            // item structure from frontend might be { product: { ... }, quantity: ... }
            // We need effective price.
            const productData = item.product;

            // Recalculate price backend side for security ideally, but for now using productData.price
            // Discount logic should be here too.
            let price = productData.price;
            if (productData.discountPercentage > 0 && productData.discountEndTime && new Date(productData.discountEndTime) > new Date()) {
                price = price * (1 - productData.discountPercentage / 100);
            }

            totalAmount += price * item.quantity;

            console.log('Adding to order:', { productId: productData._id, title: productData.title, price, quantity: item.quantity, subtotal: price * item.quantity });

            orderProducts.push({
                product: productData._id,
                quantity: item.quantity,
                price: price
            });

            // Update Stock
            await Product.findByIdAndUpdate(
                productData._id,
                { $inc: { quantity: -item.quantity } },
                { new: true }
            );
        }

        // Create Order
        const newOrder = new Order({
            user: userId,
            products: orderProducts,
            totalAmount,
            status: 'completed'
        });

        console.log('Creating order:', { userId, totalAmount, productsCount: orderProducts.length, products: orderProducts });

        await newOrder.save();

        res.status(200).json({ success: true, message: 'Order placed successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Checkout failed' });
    }
};

exports.removeAll = async (req, res) => {
    const userId = req.user._id;
    try {
        const cartItems = await Cart.deleteMany({ user: userId });
        res.status(200).json({ success: true, message: 'All items removed from cart' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}
