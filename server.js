import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bodyParser from 'body-parser';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import multer from 'multer';
import bcrypt from 'bcrypt';
import { check, validationResult } from 'express-validator';
import { dirname } from 'path';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const uploadsDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Initialization
const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/local-services-finder';

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  }));
app.options('*', cors());

// JSON parsing
app.use(bodyParser.json());

// Static folder for uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later' }
});
app.use(limiter);

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000
    });
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err);
    setTimeout(connectDB, 5000);
  }
};
connectDB();

// User schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true }
});
const User = mongoose.model('User', userSchema);

// Service schema
const ServiceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, required: true, trim: true },
  rating: { type: Number, min: 0, max: 5, required: true },
  contact: { type: String, required: true, trim: true },
  pinCode: { type: String, required: true, match: /^\d{6}$/ },
  imageUrl: { type: String },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  }
});

const Service = mongoose.model('Service', ServiceSchema);

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'uploads/'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

// Validation middleware
const validateService = [
  check('name').notEmpty().withMessage('Name is required'),
  check('type').notEmpty().withMessage('Type is required'),
  check('rating').isFloat({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5'),
  check('contact').notEmpty().withMessage('Contact is required'),
  check('pinCode').matches(/^\d{6}$/).withMessage('Invalid pincode format'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

// ====== ROUTES ======

// Signup route
app.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });

    await newUser.save();
    res.status(201).json({ message: 'Signup successful' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST route to add a new service
app.post('/services', upload.single('image'), validateService, async (req, res, next) => {
  try {
    const { name, type, contact, pinCode, lat, lng } = req.body;
    const rating = parseFloat(req.body.rating);
    const imageUrl = req.file ? req.file.path : null;
    console.log("New service:", req.body);

    const newService = new Service({
      name,
      type,
      rating,
      contact,
      pinCode,
      imageUrl,
      location: {
        lat: parseFloat(lat),
        lng: parseFloat(lng)
      }
    });


    await newService.save();
    res.status(201).json({ message: 'Service added successfully', imageUrl });
  } catch (err) {
    next(err);
  }
});

// GET services by pincode
app.get('/services/pin', async (req, res, next) => {
  try {
    const { pinCode } = req.query;
    if (!pinCode || !/^\d{6}$/.test(pinCode)) {
      return res.status(400).json({ message: "Invalid pincode format" });
    }
    const services = await Service.find({ pinCode });
    res.json(services);
  } catch (err) {
    next(err);
  }
});

// GET services by type
app.get('/services/type', async (req, res) => {
  const type = req.query.type;

  if (type) {
  const services = await Service.find({ type: new RegExp(`^${type}$`, 'i') });
  return res.status(200).json(services);
}
  if (!type) {
    return res.status(400).json({ message: "Type is required" });
  }

  try {
    // Force case-insensitive match on type
    const services = await Service.find({
    type: { $regex: new RegExp(type, 'i') }  // ✅ case-insensitive search
  });

    console.log("Type match:", type, "Results:", services.length);
    res.json(services);
  } catch (err) {
    console.error("Error in /services/type:", err);
    res.status(500).json({ message: "Server error" });
  }
});


  

// GET all services
app.get('/services', async (req, res) => {
  try {
    const services = await Service.find();
    res.json(services);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

// Combined search by location and/or query
app.get('/services/search', async (req, res, next) => {
  try {
    const { location, query } = req.query;
    console.log('Search API hit with:', { location, query });

    const searchCriteria = { $and: [] };

    if (location) {
      searchCriteria.$and.push({
        pinCode: { $regex: new RegExp(location, 'i') }
      });
    }


    if (query) {
      searchCriteria.$and.push({
        $or: [
          { name: { $regex: new RegExp(query, 'i') } },
          { type: { $regex: new RegExp(query, 'i') } }
        ]
      });
    }

    if (searchCriteria.$and.length === 0) {
      return res.status(400).json({ message: "Location or query is required" });
    }

    console.log('Final search criteria:', JSON.stringify(searchCriteria, null, 2));

    const services = await Service.find(searchCriteria);
    console.log('Services found:', services);

    if (services.length === 0) {
      return res.status(404).json({ message: "No services found" });
    }

    res.json(services);
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ message: "Search failed. Try again." });
  }
});


// DELETE service by name
app.delete('/services/name', async (req, res, next) => {
  try {
    const { name } = req.query;
    if (!name) {
      return res.status(400).json({ message: "Service name is required" });
    }
    const service = await Service.findOneAndDelete({ name });
    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }
    res.json({ message: "Service deleted successfully" });
  } catch (err) {
    next(err);
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
