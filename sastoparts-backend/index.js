const express = require('express');
const dotenv = require('dotenv');
const connectToDB = require('./database/db');
const cors = require('cors');
const cloudinary = require('cloudinary').v2;
const acceptMultimedia = require('connect-multiparty');
const bookingRoutes = require('./routes/bookingRoutes');
const orderRoutes = require('./routes/orderRoutes');
const shippingRoutes = require('./routes/shippingRoutes');
const session = require('express-session');


// create app
const app = express();

// config dotenv
dotenv.config();

// connect DB
connectToDB();

// cloudinary config
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

// middleware
app.use(acceptMultimedia());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ CORS FIX (IMPORTANT)
const corsOptions = {
    origin: [
        'http://localhost:3000',
        'http://localhost:3001',
        'https://localhost:3000'
    ],
    credentials: true
};
app.use(cors(corsOptions));

// ✅ Handle preflight requests
app.options('*', cors(corsOptions));

// session config (FIXED)
app.use(session({
    secret: process.env.SESSION_SECRET || "secret123",
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,        // ❗ MUST be false for HTTP
        httpOnly: true,
        maxAge: 1000 * 60 * 30,
        sameSite: 'Lax'       // ❗ prevents CORS issues
    }
}));

// routes
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/product', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/createorder', orderRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/shipping', shippingRoutes);


// test route
app.get('/', (req, res) => {
    res.send("API running...");
});

// port
const PORT = process.env.PORT || 4000;

// ✅ SIMPLE HTTP SERVER (NO HTTPS)
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

module.exports = app;