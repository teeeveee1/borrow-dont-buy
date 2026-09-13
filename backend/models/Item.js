const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    deposit: {
        type: Number,
        default: 0
    },

    image: {
        type: String,
        default: ""
    },

    isAvailable: {
        type: Boolean,
        default: true
    }

});

module.exports = mongoose.model("Item", itemSchema);