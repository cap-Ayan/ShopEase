const express = require('express');
const multer = require('multer');

const { addProduct, getProducts, getProductById, deleteProduct, updateProduct, uploadProducts } = require('../controllers/productController.js');
const authenticateUser = require('../middlewares/authMiddleware.js');

const router = express.Router();

// Multer config for memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.get('/getProducts', getProducts);
router.get('/getProductById/:id', getProductById);
router.post('/addProduct', addProduct);
router.delete('/deleteProduct/:id', deleteProduct);
router.put('/updateProduct/:id', updateProduct);
router.post('/uploadProducts', authenticateUser, upload.single('file'), uploadProducts);

module.exports = router;

