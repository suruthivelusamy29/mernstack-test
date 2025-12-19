//-------------SECTION D: Bonus Questions--------------//
//Bonus 1: Rate Limiting per User

const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100,
  message: "Too many requests from this user. Try again later."
});


const guestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 20,
  message: "Too many requests from this IP. Try again later."
});
r
const conditionalRateLimiter = (req, res, next) => {
  if (req.headers.authorization) {
  
    authLimiter(req, res, next);
  } else {

    guestLimiter(req, res, next);
  }
};

app.use(conditionalRateLimiter);




//Bonus 2: Product Image Upload
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const uniqueName = `product_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});


const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  if (allowedTypes.test(file.mimetype) && allowedTypes.test(path.extname(file.originalname).toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error("Only images are allowed"));
  }
};

const upload = multer({ storage, fileFilter });

const productSchema = new mongoose.Schema({
  title: String,
  price: Number,
  imagePath: String
});
const Product = mongoose.model("Product", productSchema);

app.post("/products", authenticateToken, upload.single("image"), async (req, res) => {
  try {
    const { title, price } = req.body;
    if (!title || !price || !req.file) return res.status(400).json({ message: "All fields are required" });

    const product = await Product.create({
      title,
      price,
      imagePath: req.file.path
    });

    res.status(201).json({ message: "Product uploaded successfully", product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


