const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const userRoutes = require("./routes/userRoutes");
const itemRoutes = require("./routes/itemRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const historyRoutes = require("./routes/historyRoutes");
const adminRoutes = require("./routes/adminRoutes");
const trackingRoutes = require("./routes/trackingRoutes");

const app = express();

const PORT = 5000;


// CORS configuration

const corsOptions = {

    origin: [
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],

    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],

    credentials: false

};

app.use(cors(corsOptions));


// Handle browser preflight requests

app.options(/.*/, cors(corsOptions));


// Allow server to understand JSON

app.use(express.json());


// Serve uploaded images

app.use("/uploads", express.static("uploads"));


// Authentication

app.use("/api/auth", authRoutes);


// Users

app.use("/api/users", userRoutes);


// Items

app.use("/api/items", itemRoutes);


// Reviews

app.use("/api/reviews", reviewRoutes);


// Notifications

app.use("/api/notifications", notificationRoutes);


// History

app.use("/api/history", historyRoutes);


// Admin

app.use("/api/admin", adminRoutes);


// Tracking

app.use("/api/tracking", trackingRoutes);


// Home route

app.get("/", (req, res) => {

    res.send("Borrow, Don't Buy API is running 🚀");

});


// Protected test route

app.get("/api/protected", authMiddleware, (req, res) => {

    res.json({

        message: "You accessed a protected route!",

        userId: req.user.userId

    });

});


// Connect to MongoDB

mongoose.connect(process.env.MONGO_URI)

    .then(() => {

        console.log("MongoDB connected successfully! 🗄️");

        app.listen(PORT, () => {

            console.log(`Server running on http://localhost:${PORT}`);

        });

    })

    .catch((error) => {

        console.error("MongoDB connection failed:", error);

    });