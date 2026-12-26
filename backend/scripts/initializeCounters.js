import "dotenv/config";

import mongoose from "mongoose";

import {
    connectDatabase,
    disconnectDatabase
} from "../src/config/database.js";

import counterModel from "../src/models/counter.model.js";

import {
    initializeCounters
} from "../src/repositories/counter.repository.js";


// Required counters for the fees management system
const requiredCounters = [
    "branch",
    "admin",
    "student",
    "payment",
    "receipt"
];


// Initialize counters safely
async function main() {

    try {

        // Allow initialization only in development
        if (
            process.env.NODE_ENV !== "development" ||
            process.env.DB_NAME !== "omkar_tutorials_dev"
        ) {
            throw new Error(
                "Counter initialization is allowed only in development"
            );
        }

        // Connect to the database
        await connectDatabase();

        // Verify the actual connected database
        if (
            mongoose.connection.name !== "omkar_tutorials_dev"
        ) {
            throw new Error("Unsafe database connection");
        }

        // Ensure the unique counter index exists
        await counterModel.createIndexes();

        // Fetch existing counters
        const existingCounters = await counterModel.find({})
            .select("name sequence -_id")
            .lean();

        // Check whether all required counters already exist
        const allCountersExist = requiredCounters.every(
            (name) => existingCounters.some(
                (counter) => counter.name === name
            )
        );

        // Never reset existing counters
        if (allCountersExist) {

            console.log("All counters are already initialized");

            console.table(existingCounters);

            return;
        }

        // Reject partially initialized counters
        if (existingCounters.length > 0) {

            throw new Error(
                "Partial counters found. Manual review required."
            );
        }

        // Get all existing database collections
        const collections = await mongoose.connection.db
            .listCollections()
            .toArray();

        // Ensure database does not contain existing business records
        for (const collection of collections) {

            // Ignore counters and MongoDB internal collections
            if (
                collection.name === counterModel.collection.name ||
                collection.name.startsWith("system.")
            ) {
                continue;
            }

            const existingRecord = await mongoose.connection.db
                .collection(collection.name)
                .findOne({}, {
                    projection: { _id: 1 }
                });

            // Do not initialize counters in an existing database
            if (existingRecord) {

                throw new Error(
                    `Existing records found in ${collection.name}. Manual review required.`
                );
            }
        }

        // Initialize counters only in a fresh database
        await initializeCounters();

        // Fetch initialized counters
        const counters = await counterModel.find({})
            .select("name sequence -_id")
            .sort({ name: 1 })
            .lean();

        console.log("\nCounters initialized successfully");

        console.table(counters);

    } catch (error) {

        console.error(
            "Counter initialization failed:",
            error.message
        );

        process.exitCode = 1;

    } finally {

        // Always close the database connection
        await disconnectDatabase();
    }
}


// Execute the script
main();