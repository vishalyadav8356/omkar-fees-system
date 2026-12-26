import mongoose from "mongoose";

// Connect the application to MongoDB
export async function connectDatabase() {

    // Check whether database configuration is available
    if (!process.env.MONGODB_URI || !process.env.DB_NAME) {
        throw new Error("MongoDB configuration is missing");
    }

    // Connect to MongoDB using the configured database
    await mongoose.connect(process.env.MONGODB_URI, {
        dbName: process.env.DB_NAME,
        maxPoolSize: 10,
        minPoolSize: 0,
        serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB connected successfully");
}

// Close the MongoDB connection
export async function disconnectDatabase() {

    await mongoose.disconnect();

    console.log("MongoDB disconnected successfully");
}   