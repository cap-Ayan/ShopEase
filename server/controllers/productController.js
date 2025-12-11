
const product = require('../model/productsModel.js');
const User = require('../model/userModel.js');

exports.addProduct = async (req, res) => {
    try {
        const { title, price, description, category, image, rating } = req.body;

        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ success: false, message: 'User not authenticated' });
        }

        const newProduct = new product({
            title,
            price,
            description,
            category,
            image,
            rating,
            createdBy: req.user.id
        });

        const savedProduct = await newProduct.save();

        // Update user's products array
        await User.findByIdAndUpdate(req.user.id, {
            $push: { products: savedProduct._id }
        });

        res.status(201).json({ success: true, message: 'Product added successfully', product: savedProduct });
    } catch (error) {
        console.error("Error adding product:", error);
        res.status(500).json({ success: false, message: 'Error adding product', error });
    }
};

exports.getProducts = async (req, res) => {
    try {
        let query = product.find({});

        if (req.query.limit) {
            const limit = parseInt(req.query.limit);
            if (!isNaN(limit) && limit > 0) {
                query = query.limit(limit);
            }
        }

        const products = await query;

        if (products) {
            res.json({ success: true, products });
        } else {
            res.status(404).send({ success: false, message: 'No Products Found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error retrieving products', error });
    }
};

exports.getProductById = (req, res) => {
    try {
        const { id } = req.params;
        product.findById(id)
            .then((prod) => {
                if (prod) {
                    res.json({ success: true, product: prod });
                } else {
                    res.status(404).json({ success: false, message: 'Product not found' });
                }
            })
            .catch((error) => {
                res.status(500).json({ success: false, message: 'Error retrieving product', error });
            });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error retrieving product', error });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedProduct = await product.findByIdAndDelete(id);

        if (deletedProduct) {
            // Remove from user's products array
            await User.updateMany(
                { products: id },
                { $pull: { products: id } }
            );

            res.json({ success: true, message: 'Product deleted successfully' });
        } else {
            res.status(404).json({ success: false, message: 'Product not found' });
        }
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ success: false, message: 'Error deleting product', error });
    }
};

exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const updateData = {};
    const allowedFields = ['title', 'price', 'description', 'category', 'image', 'discountPercentage', 'discountEndTime', 'quantity'];
    allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
            updateData[field] = req.body[field];
        }
    });

    try {
        const updatedProduct = await product.findByIdAndUpdate(id, updateData, { new: true });
        if (!updatedProduct) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, message: 'Product updated successfully', product: updatedProduct });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error updating product', error });
    }
};

const xlsx = require('xlsx');

exports.uploadProducts = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        // Admin check validation should be done via middleware ideally, but confirming req.user
        if (!req.user || !req.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Access denied. Admins only.' });
        }

        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const productsData = xlsx.utils.sheet_to_json(sheet);

        if (!productsData || productsData.length === 0) {
            return res.status(400).json({ success: false, message: 'Excel sheet is empty or invalid' });
        }

        const validProducts = [];
        const errors = [];

        productsData.forEach((item, index) => {
            const rowNumber = index + 2; // +1 for 0-index, +1 for header row
            const missingFields = [];

            if (!item.title) missingFields.push('title');
            if (!item.price) missingFields.push('price');
            if (!item.description) missingFields.push('description');
            if (!item.category) missingFields.push('category');
            if (!item.image) missingFields.push('image');

            if (missingFields.length > 0) {
                errors.push({
                    row: rowNumber,
                    message: `Missing fields: ${missingFields.join(', ')}`
                });
            } else {
                validProducts.push({
                    title: item.title,
                    price: item.price,
                    description: item.description,
                    category: item.category,
                    image: item.image,
                    rating: {
                        rate: item.ratingRate || 0,
                        count: item.ratingCount || 0
                    },
                    discountPercentage: item.discountPercentage || 0,
                    quantity: item.quantity || 1,
                    createdBy: req.user.id
                });
            }
        });

        if (validProducts.length > 0) {
            const savedProducts = await product.insertMany(validProducts);

            // Update user's products array with all new IDs
            const newProductIds = savedProducts.map(p => p._id);
            await User.findByIdAndUpdate(req.user.id, {
                $push: { products: { $each: newProductIds } }
            });
        }

        res.status(201).json({
            success: true,
            message: 'Upload processed',
            count: validProducts.length,
            skipped: errors.length,
            errors: errors
        });

    } catch (error) {
        console.error("Upload error:", error);
        res.status(500).json({ success: false, message: 'Failed to upload products', error: error.message });
    }
};

