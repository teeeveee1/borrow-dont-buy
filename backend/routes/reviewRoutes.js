const express = require("express");
const Review = require("../models/Review");
const Item = require("../models/Item");
const BorrowRequest = require("../models/BorrowRequest");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ADD REVIEW
router.post("/:itemId", authMiddleware, async (req, res) => {
    try {
        const { rating, comment } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                message: "Rating must be between 1 and 5"
            });
        }

        const item = await Item.findById(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        const borrowed = await BorrowRequest.findOne({
            item: item._id,
            borrower: req.user.userId,
            status: "returned"
        });

        if (!borrowed) {
            return res.status(400).json({
                message: "You can review an item only after returning it"
            });
        }

        const existingReview = await Review.findOne({
            item: item._id,
            reviewer: req.user.userId
        });

        if (existingReview) {
            return res.status(400).json({
                message: "You already reviewed this item"
            });
        }

        const review = new Review({
            item: item._id,
            reviewer: req.user.userId,
            rating,
            comment
        });

        await review.save();

        res.status(201).json({
            message: "Review added successfully",
            review
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to add review",
            error: error.message
        });
    }
});


// GET REVIEWS FOR ITEM
router.get("/:itemId", authMiddleware, async (req, res) => {
    try {
        const reviews = await Review.find({
            item: req.params.itemId
        }).populate("reviewer", "name");

        res.status(200).json({
            message: "Reviews fetched successfully",
            reviews
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch reviews",
            error: error.message
        });
    }
});

module.exports = router;