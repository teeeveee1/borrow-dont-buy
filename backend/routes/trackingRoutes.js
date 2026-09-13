const express = require("express");

const BorrowRequest = require("../models/BorrowRequest");
const Item = require("../models/Item");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();



// RETURN ITEM

router.put("/return/:requestId", authMiddleware, async (req, res) => {

    try {

        const request = await BorrowRequest.findById(req.params.requestId);

        if (!request) {

            return res.status(404).json({
                message: "Borrow request not found"
            });

        }

        if (request.status !== "accepted") {

            return res.status(400).json({
                message: "Only active borrowings can be returned"
            });

        }

        if (
            request.borrower.toString() !== req.user.userId &&
            request.owner.toString() !== req.user.userId
        ) {

            return res.status(403).json({
                message: "You are not allowed to return this item"
            });

        }

        request.status = "returned";
        request.returnDate = new Date();

        await request.save();


        // MAKE ITEM AVAILABLE AGAIN

        const item = await Item.findById(request.item);

        console.log("RETURN DEBUG - item:", item);

        if (item) {

            item.isAvailable = true;

            await item.save();

            console.log(
                "RETURN DEBUG - item availability:",
                item.isAvailable
            );

        } else {

            console.log(
                "RETURN DEBUG - ITEM NOT FOUND:",
                request.item
            );

        }


        // CREATE NOTIFICATION

        await Notification.create({

            user: request.owner,

            message: "An item has been returned",

            type: "return"

        });


        res.status(200).json({

            message: "Item returned successfully",

            request

        });

    } catch (error) {

        console.error("RETURN ERROR:", error);

        res.status(500).json({

            message: "Failed to return item",

            error: error.message

        });

    }

});



// GET ACTIVE BORROWINGS

router.get("/active", authMiddleware, async (req, res) => {

    try {

        const borrowings = await BorrowRequest.find({

            borrower: req.user.userId,

            status: "accepted"

        })

            .populate("item", "name category deposit")

            .populate("owner", "name email");


        res.status(200).json({

            message: "Active borrowings fetched successfully",

            borrowings

        });

    } catch (error) {

        res.status(500).json({

            message: "Failed to fetch active borrowings",

            error: error.message

        });

    }

});



// GET OVERDUE ITEMS

router.get("/overdue", authMiddleware, async (req, res) => {

    try {

        const today = new Date();

        const overdue = await BorrowRequest.find({

            borrower: req.user.userId,

            status: "accepted",

            dueDate: { $lt: today }

        })

            .populate("item", "name category deposit")

            .populate("owner", "name email");


        res.status(200).json({

            message: "Overdue items fetched successfully",

            overdue

        });

    } catch (error) {

        res.status(500).json({

            message: "Failed to fetch overdue items",

            error: error.message

        });

    }

});



// GET UPCOMING RETURN REMINDERS

router.get("/reminders", authMiddleware, async (req, res) => {

    try {

        const today = new Date();

        const reminderDate = new Date();

        reminderDate.setDate(today.getDate() + 2);

        const reminders = await BorrowRequest.find({

            borrower: req.user.userId,

            status: "accepted",

            dueDate: {

                $gte: today,

                $lte: reminderDate

            }

        })

            .populate("item", "name category")

            .populate("owner", "name email");


        res.status(200).json({

            message: "Return reminders fetched successfully",

            reminders

        });

    } catch (error) {

        res.status(500).json({

            message: "Failed to fetch reminders",

            error: error.message

        });

    }

});


module.exports = router;