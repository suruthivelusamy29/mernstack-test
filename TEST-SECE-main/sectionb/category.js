//Question 1: Create a New Schema & CRUD APIs
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json()); 


// -----------------------------//
const CategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const Category = mongoose.model('Category', CategorySchema);


app.post('/categories', async (req, res) => {
  try {
    const newCategory = await Category.create(req.body);
    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: newCategory
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});


app.get('/categories', async (req, res) => {
  try {
    const categoryList = await Category.find();
    res.status(200).json({
      success: true,
      data: categoryList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


app.get('/categories/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    res.status(200).json({
      success: true,
      data: category
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid category ID"
    });
  }
});


app.put('/categories/:id', async (req, res) => {
  try {
    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: updatedCategory
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});


app.delete('/categories/:id', async (req, res) => {
  try {
    const removedCategory = await Category.findByIdAndDelete(req.params.id);

    if (!removedCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Category deleted successfully"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid category ID"
    });
  }
});

//---------------------------2.Create a password reset functionality with the following APIs:------------//
//PART A(1)
const nodemailer = require('nodemailer');


app.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

  
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }


    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.otp = otp;
    await user.save();

   
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'your_email@gmail.com',
        pass: 'your_email_password'
      }
    });

    await transporter.sendMail({
      to: email,
      subject: "Password Reset OTP",
      text: `Your OTP for password reset is ${otp}`
    });

    res.json({ message: "OTP sent successfully to your email" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

//part A(2):
const bcrypt = require('bcrypt');
app.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

 
    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }


    const hashedPassword = await bcrypt.hash(newPassword, 10);

 
    user.password = hashedPassword;
    user.otp = null;
    await user.save();

    res.json({ message: "Password reset successful" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
//------------------------------------ Part B: JWT Middleware (7 Marks)----------------//
const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "Access token missing" });
    }


    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, "secret_key");
    req.user = decoded;

    next(); 
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }

  app.delete('/deleteproduct/:id', authenticateToken, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

};

//--------------------------------------Question 3: Advanced API Features (10 Marks)-------------------------
//Part A: Pagination
app.get('/products', async (req, res) => {
  try {
   
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const totalProducts = await Product.countDocuments();


    const products = await Product.find()
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalProducts / limit);

    res.json({
      products: products,
      currentPage: page,
      totalPages: totalPages,
      totalProducts: totalProducts
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// eg reuest method :GET /products?page=2&limit=5
//-------------Part B: Search & Filter----------------

app.get('/products/search', async (req, res) => {
  try {
    const { query, minPrice, maxPrice } = req.query;

    // Build filter object
    const filter = {};

    if (query) {
      filter.title = { $regex: query, $options: 'i' }; // case-insensitive search
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    const products = await Product.find(filter);

    res.json({
      products: products
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

//-----------------------------------Question 4: Error Handling & Validation ---------------//
//Part A: Input Validation Middleware
const validateSignup = (req, res, next) => {
  const { username, email, password } = req.body;

  if (!username || username.length < 3 || !/^[a-zA-Z0-9]+$/.test(username)) {
    return res.status(400).json({
      message: "Username must be at least 3 characters and alphanumeric only"
    });
  }


  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  const passwordRegex = /^(?=.*[0-9]).{8,}$/;
  if (!password || !passwordRegex.test(password)) {
    return res.status(400).json({
      message: "Password must be at least 8 characters and contain at least one number"
    });
  }

  next();
  app.post('/signup', validateSignup, async (req, res) => {

  res.json({ message: "User created successfully" });
});

};
//Part B: Global Error Handler
const errorHandler = (err, req, res, next) => {

  console.error(`[${new Date().toISOString()}] Error:`, err.message)
const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' 
    ? "Something went wrong!" 
    : err.message;

  res.status(statusCode).json({
    success: false,
    message: message
  });
};

app.use(errorHandler);

