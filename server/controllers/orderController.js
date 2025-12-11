const Order = require('../model/orderModel');
const Product = require('../model/productsModel');

exports.getAdminStats = async (req, res) => {
    try {
        const userId = req.user._id;

        // Find all orders where the current user (admin) is the creator of the products
        // This is tricky because an order might contain products from multiple admins.
        // For this specific requirement "his products", we should filter sold items by product creator.

        // 1. Find all products created by this admin
        const adminProducts = await Product.find({ createdBy: userId }).select('_id');
        let adminProductIds = adminProducts.map(p => p._id.toString());

        console.log('Admin products found:', adminProductIds.length);

        // If no products have createdBy set (legacy products), show all products for this admin
        if (adminProductIds.length === 0) {
            console.log('No products with createdBy found, checking all products...');
            const allProducts = await Product.find({}).select('_id');
            adminProductIds = allProducts.map(p => p._id.toString());
            console.log('Using all products:', adminProductIds.length);
        }

        if (adminProductIds.length === 0) {
            return res.status(200).json({
                success: true,
                stats: {
                    totalRevenue: 0,
                    totalSalesCount: 0,
                    pendingOrders: 0
                }
            });
        }

        // 2. Find all orders that contain these products
        const orders = await Order.find({ 'products.product': { $in: adminProductIds } });

        console.log('Orders found:', orders.length);

        let totalRevenue = 0;
        let totalSalesCount = 0;

        orders.forEach(order => {
            order.products.forEach(item => {
                if (adminProductIds.includes(item.product.toString())) {
                    console.log('Item:', { price: item.price, quantity: item.quantity, revenue: item.price * item.quantity });
                    totalRevenue += item.price * item.quantity;
                    totalSalesCount += item.quantity;
                }
            });
        });

        console.log('Final Stats:', { totalRevenue, totalSalesCount });

        res.status(200).json({
            success: true,
            stats: {
                totalRevenue: parseFloat(totalRevenue.toFixed(2)),
                totalSalesCount,
                pendingOrders: 0 // Mocking pending for now as logic isn't fully defined
            }
        });

    } catch (error) {
        console.error("Error fetching stats:", error);
        res.status(500).json({ success: false, message: "Error fetching stats" });
    }
};

exports.getMonthlyRevenue = async (req, res) => {
    try {
        const userId = req.user._id;

        // Find all products created by this admin
        const adminProducts = await Product.find({ createdBy: userId }).select('_id');
        let adminProductIds = adminProducts.map(p => p._id.toString());

        // If no products have createdBy set (legacy products), show all products for this admin
        if (adminProductIds.length === 0) {
            const allProducts = await Product.find({}).select('_id');
            adminProductIds = allProducts.map(p => p._id.toString());
        }

        if (adminProductIds.length === 0) {
            return res.status(200).json({
                success: true,
                monthlyData: []
            });
        }

        // Get orders from the last 12 months
        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

        const orders = await Order.find({
            'products.product': { $in: adminProductIds },
            createdAt: { $gte: twelveMonthsAgo }
        });

        // Initialize monthly data for the last 12 months
        const monthlyRevenue = {};
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        // Create entries for last 12 months
        for (let i = 11; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthKey = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
            monthlyRevenue[monthKey] = 0;
        }

        // Aggregate revenue by month
        orders.forEach(order => {
            const orderDate = new Date(order.createdAt);
            const monthKey = `${monthNames[orderDate.getMonth()]} ${orderDate.getFullYear()}`;

            order.products.forEach(item => {
                if (adminProductIds.includes(item.product.toString())) {
                    if (monthlyRevenue[monthKey] !== undefined) {
                        monthlyRevenue[monthKey] += item.price * item.quantity;
                    }
                }
            });
        });

        // Convert to array format for chart
        const monthlyData = Object.keys(monthlyRevenue).map(month => ({
            month,
            revenue: parseFloat(monthlyRevenue[month].toFixed(2))
        }));

        res.status(200).json({
            success: true,
            monthlyData
        });

    } catch (error) {
        console.error("Error fetching monthly revenue:", error);
        res.status(500).json({ success: false, message: "Error fetching monthly revenue" });
    }
};

exports.createOrder = async (req, res) => {
    try {
        const userId = req.user._id;
        const { products, totalAmount, status } = req.body;

        // Validate input
        if (!products || products.length === 0) {
            return res.status(400).json({ success: false, message: "No products in order" });
        }

        // Create order
        const order = await Order.create({
            user: userId,
            products,
            totalAmount,
            status: status || 'completed'
        });

        res.status(201).json({
            success: true,
            message: "Order created successfully",
            order
        });

    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({ success: false, message: "Error creating order" });
    }
};
