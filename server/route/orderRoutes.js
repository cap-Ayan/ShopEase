const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const verifyUser = require('../middlewares/authMiddleware');

router.get('/adminStats', verifyUser, orderController.getAdminStats);
router.get('/monthlyRevenue', verifyUser, orderController.getMonthlyRevenue);
router.post('/createOrder', verifyUser, orderController.createOrder);

module.exports = router;
