const { getUser, registerUser, loginUser, logoutUser, verifyOtp, sendOtp, addToWishlist, removeFromWishlist } = require('../controllers/userController.js');

const authenticateUser = require('../middlewares/authMiddleware.js');


const express = require('express');
const router = express.Router();


router.post('/register', registerUser);

router.post('/login', loginUser);

router.get('/getUser', authenticateUser, getUser);

router.delete('/logout', logoutUser);

router.post('/verify', verifyOtp);

router.post('/send', sendOtp);
router.post('/addWishlist', authenticateUser, addToWishlist);
router.post('/removeWishlist', authenticateUser, removeFromWishlist);

module.exports = router;



