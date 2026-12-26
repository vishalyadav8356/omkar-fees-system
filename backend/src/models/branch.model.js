import mongoose from "mongoose";

const branchSchema = new mongoose.Schema({

    // Unique and permanent branch code
    branchCode: {
        type: String,
        required: true,
        trim: true,
        uppercase: true,
        immutable: true,
        match: /^BR\d{3,}$/
    },

    // Name of the branch
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    // Complete address of the branch
    address: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    },

    // Official contact number of the branch
    phone: {
        type: String,
        required: true,
        trim: true,
        match: /^[6-9]\d{9}$/
    },

    // Official branch email (optional)
    email: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 254
    },

    // Current operational status of the branch
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    },

    // Date when the branch was opened
    openingDate: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});


// Prevent duplicate branch codes
branchSchema.index(
    { branchCode: 1 },
    { unique: true }
);


// Create the branch model
const branchModel = mongoose.model("Branch", branchSchema);

export default branchModel;