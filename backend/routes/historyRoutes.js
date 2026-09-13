const express = require("express");
const BorrowRequest = require("../models/BorrowRequest");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// BORROWING HISTORY
router.get("/borrowed", authMiddleware, async (req, res) => {
    try {
        const history = await BorrowRequest.find({
            borrower: req.user.userId,
            status: { $in: ["accepted", "returned"] }
        })
            .populate("item", "name category deposit image")
            .populate("owner", "name email")
            .sort({ startDate: -1 });

        res.status(200).json({
            message: "Borrowing history fetched successfully",
            history
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch borrowing history",
            error: error.message
        });
    }
});


// LENDING HISTORY
router.get("/lent", authMiddleware, async (req, res) => {
    try {
        const history = await BorrowRequest.find({
            owner: req.user.userId,
            status: { $in: ["accepted", "returned"] }
        })
            .populate("item", "name category deposit")
            .populate("borrower", "name email")
            .sort({ startDate: -1 });

        res.status(200).json({
            message: "Lending history fetched successfully",
            history
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch lending history",
            error: error.message
        });
    }
});

module.exports = router;