const mongoose = require("mongoose");

const borrowRequestSchema = new mongoose.Schema({
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Item",
        required: true
    },

    borrower: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    status: {
        type: String,
        enum: ["pending", "accepted", "rejected", "returned"],
        default: "pending"
    },

    deposit: {
        type: Number,
        default: 0
    },

    startDate: {
        type: Date
    },

    dueDate: {
        type: Date
    },

    returnDate: {
        type: Date
    }
});

module.exports = mongoose.model("BorrowRequest", borrowRequestSchema);