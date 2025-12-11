const userModel = require('../model/userModel.js');
const Otp = require("../model/otpModel.js");
const nodemailer = require("nodemailer");
const { generateHashedPassword, generateToken, verifyPassword } = require('../utils/authantication.js');

const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});




exports.registerUser = async (req, res) => {
  const { userName, email, password, otp, isAdmin } = req.body;

  try {
    // Check if user already exists
    let existingUser = await userModel.findOne({ email });


    if (!otp) {

      if (existingUser) {
        return res.status(400).json({ success: false, message: "User already exists" });
      }

      // Create user with isVerified = false
      const newUser = await userModel.create({
        userName,
        email,
        password: await generateHashedPassword(password),
        isVerified: false,
        isAdmin: isAdmin
      });

      // Create OTP
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      await Otp.create({ email, otp: otpCode });

      // Send email
      await transporter.sendMail({
        from: `"ShopEase" <${process.env.SENDER_EMAIL}>`,
        to: email,
        subject: "Verify Your Email - OTP",
        html: `
          <h2>Verify Your Account</h2>
          <p>Your OTP is: <b>${otpCode}</b></p>
          <p>It expires in 5 minutes.</p>
        `
      });

      return res.json({
        success: true,
        message: "User created. OTP sent to email.",
      });
    }


    if (otp) {

      const validOtp = await Otp.findOne({ email, otp });
      if (!validOtp) {
        return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
      }

      // Delete OTP after verification
      await Otp.deleteMany({ email });

      // Mark user as verified
      await userModel.findOneAndUpdate(
        { email },
        { isVerified: true },
      );

      const user = await userModel.findOne({ email });

      // Create token after verification
      const token = await generateToken({ userId: user._id });

      res.cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
      });

      return res.status(200).json({
        success: true,
        message: "OTP verified. User activated.",
        user: {
          id: user._id,
          name: user.userName,
          email: user.email,
        }
      });
    }

    return res.status(400).json({ success: false, message: "Invalid request" });

  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
};

exports.loginUser = async (req, res) => {
  console.log("Login request received:", req.body);

  const { email, password, otp } = req.body;

  try {
    const user = await userModel.findOne({ email });
    console.log("User found:", user);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }


    if (password && !otp) {
      const isPasswordValid = await verifyPassword(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ success: false, message: "Invalid password" });
      }

      //   // Generate 6-digit OTP
      //   const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      //   console.log("OTP generated:", otpCode);


      //   // Save OTP to DB (expire in 5 minutes)
      //   await Otp.create({ email, otp: otpCode });

      //   console.log("OTP sent to email:", otpCode);


      //   // Send OTP via email
      //   await transporter.sendMail({
      //     from: `"ShopEase" <${process.env.SENDER_EMAIL}>`,
      //     to: email,
      //     subject: "Your Login OTP",
      //     text: `Your OTP code is ${otpCode}. It will expire in 5 minutes.`,
      //   });

      //   return res.json({ success: true, message: "OTP sent to your email" });
      // }


      // if (otp) {
      //   const validOtp = await Otp.findOne({ email, otp });
      //   if (!validOtp) {
      //     return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
      //   }

      //   // OTP is valid → delete it and generate token
      //   await Otp.deleteMany({ email });

      const token = await generateToken({ userId: user._id });

      res.cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
      });

      return res.json({
        success: true,
        message: "User logged in successfully",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      });
    }

    // If neither password nor otp provided
    res.status(400).json({ success: false, message: "Missing credentials" });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, message: "Error logging in user", error });
  }
};


exports.getUser = async (req, res) => {

  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const userPopulated = await userModel.findById(user._id).populate('wishlist');
  res.json({ success: true, user: userPopulated });
}

exports.logoutUser = async (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'User logged out successfully' });


}

exports.verifyOtp = async (req, res) => {

  const { email, otp } = req.body;


  const validOtp = await Otp.findOne({ email, otp });
  if (!validOtp) {
    return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
  }

  await userModel.findOneAndUpdate({ email }, { isVerified: true })



  // OTP is valid → delete it and generate token
  await Otp.deleteMany({ email });

  res.json({
    success: true,
    message: "User verified successfully",
  })

}

exports.sendOtp = async (req, res) => {

  const { email } = req.body;



  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  console.log("OTP generated:", otpCode);


  // Save OTP to DB (expire in 5 minutes)
  await Otp.create({ email, otp: otpCode });

  console.log("OTP sent to email:", otpCode);


  // Send OTP via email
  await transporter.sendMail({
    from: `"ShopEase" <${process.env.SENDER_EMAIL}>`,
    to: email,
    subject: "Your Login OTP",
    text: `Your OTP code is ${otpCode}. It will expire in 5 minutes.`,
  });

  return res.json({ success: true, message: "OTP sent to your email" });



}

exports.addToWishlist = async (req, res) => {
  const { productId } = req.body;
  const userId = req.user._id;

  try {
    const user = await userModel.findById(userId);
    if (user.wishlist.includes(productId)) {
      return res.status(400).json({ success: false, message: "Product already in wishlist" });
    }
    user.wishlist.push(productId);
    await user.save();
    res.json({ success: true, message: "Added to wishlist", wishlist: user.wishlist });
  } catch (error) {
    console.error("Error adding to wishlist:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.removeFromWishlist = async (req, res) => {
  const { productId } = req.body;
  const userId = req.user._id;

  try {
    const user = await userModel.findById(userId);
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    await user.save();
    res.json({ success: true, message: "Removed from wishlist", wishlist: user.wishlist });
  } catch (error) {
    console.error("Error removing from wishlist:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
