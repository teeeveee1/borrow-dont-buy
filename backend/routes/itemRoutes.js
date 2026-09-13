const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");
const BorrowRequest = require("../models/BorrowRequest");
const Deposit = require("../models/Deposit");

const router = express.Router();


// ===============================
// IMAGE UPLOAD CONFIGURATION
// ===============================

const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },

    filename: function (req, file, cb) {
        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

const fileFilter = function (req, file, cb) {

    const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed"));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});


// ===============================
// ADD ITEM
// ===============================

router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    async (req, res) => {

        try {

            const {
                name,
                description,
                category,
                deposit
            } = req.body;

            if (!name || !description || !category) {
                return res.status(400).json({
                    message: "Name, description and category are required"
                });
            }

            let imagePath = "";

            if (req.file) {
                imagePath = `/uploads/${req.file.filename}`;
            }

            const newItem = new Item({
                name,
                description,
                category,
                deposit,
                image: imagePath,
                owner: req.user.userId
            });

            await newItem.save();

            res.status(201).json({
                message: "Item added successfully",
                item: newItem
            });

        } catch (error) {

            res.status(500).json({
                message: "Failed to add item",
                error: error.message
            });

        }

    }
);


// ===============================
// EDIT ITEM
// ===============================

router.put("/:id", authMiddleware, async (req, res) => {

    try {

        const {
            name,
            description,
            category,
            deposit,
            isAvailable
        } = req.body;

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (item.owner.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "You can only edit your own items"
            });
        }

        if (name) item.name = name;
        if (description) item.description = description;
        if (category) item.category = category;
        if (deposit !== undefined) item.deposit = deposit;
        if (isAvailable !== undefined) item.isAvailable = isAvailable;

        await item.save();

        res.status(200).json({
            message: "Item updated successfully",
            item: item
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to update item",
            error: error.message
        });

    }

});


// ===============================
// DELETE ITEM
// ===============================

router.delete("/:id", authMiddleware, async (req, res) => {

    try {

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (item.owner.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "You can only delete your own items"
            });
        }

        await Item.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Item deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to delete item",
            error: error.message
        });

    }

});


// ===============================
// GET ALL ITEMS
// PUBLIC
// ===============================

router.get("/", async (req, res) => {

    try {

        const items = await Item.find()
            .populate("owner", "name email");

        res.status(200).json({
            message: "Items fetched successfully",
            items: items
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch items",
            error: error.message
        });

    }

});


// ===============================
// SEARCH & FILTER ITEMS
// PUBLIC
// ===============================

router.get("/search", async (req, res) => {

    try {

        const {
            search,
            category,
            available
        } = req.query;

        let filter = {};

        if (search) {

            filter.$or = [
                {
                    name: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: search,
                        $options: "i"
                    }
                }
            ];

        }

        if (category) {
            filter.category = category;
        }

        if (available !== undefined) {
            filter.isAvailable = available === "true";
        }

        const items = await Item.find(filter)
            .populate("owner", "name email");

        res.status(200).json({
            message: "Search results fetched successfully",
            items: items
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to search items",
            error: error.message
        });

    }

});


// ===============================
// GET BORROW REQUESTS FOR OWNER
// ===============================

router.get("/requests", authMiddleware, async (req, res) => {

    try {

        const requests = await BorrowRequest.find({
            owner: req.user.userId
        })
            .populate("item", "name category deposit")
            .populate("borrower", "name email");

        res.status(200).json({
            message: "Borrow requests fetched successfully",
            requests: requests
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch borrow requests",
            error: error.message
        });

    }

});


// ===============================
// GET SINGLE ITEM
// PUBLIC
// ===============================

router.get("/:id", async (req, res) => {

    try {

        const item = await Item.findById(req.params.id)
            .populate("owner", "name email");

        if (!item) {

            return res.status(404).json({
                message: "Item not found"
            });

        }

        res.status(200).json({
            message: "Item fetched successfully",
            item: item
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch item",
            error: error.message
        });

    }

});


// ===============================
// REQUEST TO BORROW ITEM
// ===============================

router.post("/:id/request", authMiddleware, async (req, res) => {

    try {

        const {
            startDate,
            dueDate
        } = req.body;

        const item = await Item.findById(req.params.id);

        if (!item) {

            return res.status(404).json({
                message: "Item not found"
            });

        }

        if (item.owner.toString() === req.user.userId) {

            return res.status(400).json({
                message: "You cannot request your own item"
            });

        }

        if (!item.isAvailable) {

            return res.status(400).json({
                message: "Item is currently unavailable"
            });

        }

        if (!startDate || !dueDate) {

            return res.status(400).json({
                message: "Start date and due date are required"
            });

        }

        if (new Date(dueDate) <= new Date(startDate)) {

            return res.status(400).json({
                message: "Due date must be after start date"
            });

        }

        const existingRequest = await BorrowRequest.findOne({
            item: item._id,
            borrower: req.user.userId,
            status: "pending"
        });

        if (existingRequest) {

            return res.status(400).json({
                message: "You already requested this item"
            });

        }

        const newRequest = new BorrowRequest({
            item: item._id,
            borrower: req.user.userId,
            owner: item.owner,
            deposit: item.deposit,
            startDate: new Date(startDate),
            dueDate: new Date(dueDate)
        });

        await newRequest.save();

        res.status(201).json({
            message: "Borrow request sent successfully",
            request: newRequest
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to send borrow request",
            error: error.message
        });

    }

});


// ===============================
// ACCEPT / REJECT BORROW REQUEST
// ===============================

router.put("/requests/:requestId", authMiddleware, async (req, res) => {

    try {

        const {
            status
        } = req.body;

        if (!["accepted", "rejected"].includes(status)) {

            return res.status(400).json({
                message: "Status must be accepted or rejected"
            });

        }

        const request = await BorrowRequest.findById(
            req.params.requestId
        );

        if (!request) {

            return res.status(404).json({
                message: "Borrow request not found"
            });

        }

        if (request.owner.toString() !== req.user.userId) {

            return res.status(403).json({
                message: "Only the item owner can update this request"
            });

        }

        request.status = status;

        await request.save();

        if (status === "accepted") {

            await Item.findByIdAndUpdate(
                request.item,
                {
                    isAvailable: false
                }
            );

        }

        res.status(200).json({
            message: `Borrow request ${status} successfully`,
            request: request
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to update borrow request",
            error: error.message
        });

    }

});


// ===============================
// CREATE DEPOSIT
// ===============================

router.post("/:id/deposit", authMiddleware, async (req, res) => {

    try {

        const request = await BorrowRequest.findById(
            req.params.id
        );

        if (!request) {

            return res.status(404).json({
                message: "Borrow request not found"
            });

        }

        if (request.status !== "accepted") {

            return res.status(400).json({
                message: "Deposit can only be created for accepted requests"
            });

        }

        const existingDeposit = await Deposit.findOne({
            item: request.item,
            borrower: request.borrower
        });

        if (existingDeposit) {

            return res.status(400).json({
                message: "Deposit already exists"
            });

        }

        const deposit = new Deposit({
            item: request.item,
            borrower: request.borrower,
            owner: request.owner,
            amount: request.deposit,
            status: "pending"
        });

        await deposit.save();

        res.status(201).json({
            message: "Deposit created successfully",
            deposit: deposit
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to create deposit",
            error: error.message
        });

    }

});


// ===============================
// UPDATE DEPOSIT STATUS
// ===============================

router.put("/deposit/:depositId", authMiddleware, async (req, res) => {

    try {

        const {
            status
        } = req.body;

        if (!["paid", "refunded"].includes(status)) {

            return res.status(400).json({
                message: "Status must be paid or refunded"
            });

        }

        const deposit = await Deposit.findById(
            req.params.depositId
        );

        if (!deposit) {

            return res.status(404).json({
                message: "Deposit not found"
            });

        }

        if (
            deposit.owner.toString() !== req.user.userId &&
            deposit.borrower.toString() !== req.user.userId
        ) {

            return res.status(403).json({
                message: "You are not allowed to update this deposit"
            });

        }

        deposit.status = status;

        await deposit.save();

        res.status(200).json({
            message: `Deposit marked as ${status}`,
            deposit: deposit
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to update deposit",
            error: error.message
        });

    }

});


module.exports = router;