const express = require("express");
const User = require("../models/User");
const Item = require("../models/Item");
const BorrowRequest = require("../models/BorrowRequest");
const Review = require("../models/Review");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const adminMiddleware = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.email !== "admin@example.com") {
            return res.status(403).json({
                message: "Admin access required"
            });
        }

        next();

    } catch (error) {
        res.status(500).json({
            message: "Admin verification failed"
        });
    }
};


// ADMIN DASHBOARD
router.get("/dashboard", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalItems = await Item.countDocuments();
        const totalRequests = await BorrowRequest.countDocuments();
        const activeBorrowings = await BorrowRequest.countDocuments({
            status: "accepted"
        });
        const totalReviews = await Review.countDocuments();

        res.status(200).json({
            message: "Admin dashboard fetched successfully",
            statistics: {
                totalUsers,
                totalItems,
                totalRequests,
                activeBorrowings,
                totalReviews
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch admin dashboard",
            error: error.message
        });
    }
});


// VIEW ALL USERS
router.get("/users", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const users = await User.find().select("-password");

        res.status(200).json({
            message: "Users fetched successfully",
            users
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch users",
            error: error.message
        });
    }
});


// VIEW ALL ITEMS
router.get("/items", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const items = await Item.find()
            .populate("owner", "name email");

        res.status(200).json({
            message: "Items fetched successfully",
            items
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch items",
            error: error.message
        });
    }
});

module.exports = router;