import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({

    // Name identifies the type of counter
    name: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        immutable: true,
        enum: [
            "branch",
            "admin",
            "student",
            "payment",
            "receipt"
        ]
    },

    // Last generated sequence number
    sequence: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
        max: Number.MAX_SAFE_INTEGER,
        validate: {
            validator: Number.isSafeInteger,
            message: "Sequence must be a safe integer"
        }
    }

}, {
    timestamps: true
});


// Maintain only one counter for each entity type
counterSchema.index(
    { name: 1 },
    { unique: true }
);


// Create the counter model
const counterModel = mongoose.model("Counter", counterSchema);

export default counterModel;