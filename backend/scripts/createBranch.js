import "dotenv/config";

import mongoose from "mongoose";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

import {
    connectDatabase,
    disconnectDatabase
} from "../src/config/database.js";

import {
    createBranchSchema
} from "../src/validators/branch.validator.js";

import {
    createNewBranch
} from "../src/services/branch.service.js";


// Create an interactive branch setup CLI
async function main() {

    let rl;

    try {

        // Allow branch creation only in development
        if (
            process.env.NODE_ENV !== "development" ||
            process.env.DB_NAME !== "omkar_tutorials_dev"
        ) {
            throw new Error(
                "Branch creation is allowed only in development"
            );
        }

        // Require an interactive terminal
        if (!stdin.isTTY || !stdout.isTTY) {
            throw new Error("Interactive terminal is required");
        }

        // Create readline interface
        rl = readline.createInterface({
            input: stdin,
            output: stdout
        });

        console.log("\n========================================");
        console.log(" OMKAR TUTORIALS - BRANCH SETUP");
        console.log("========================================\n");

        // Connect to MongoDB
        await connectDatabase();

        // Verify the actual connected database
        if (
            mongoose.connection.name !== "omkar_tutorials_dev"
        ) {
            throw new Error("Unsafe database connection");
        }

        console.log("\nEnter branch details:\n");

        // Collect branch details from the developer
        const name = await rl.question(
            "Branch name: "
        );

        const address = await rl.question(
            "Branch address: "
        );

        const phone = await rl.question(
            "Branch phone: "
        );

        const email = await rl.question(
            "Branch email (optional): "
        );

        const openingDate = await rl.question(
            "Opening date (YYYY-MM-DD, optional): "
        );

        // Prepare input for validation
        const input = {
            name,
            address,
            phone,
            email,
            openingDate
        };

        // Validate branch details before confirmation
        const result = createBranchSchema.safeParse(input);

        // Display validation errors
        if (!result.success) {

            console.log("\nInvalid branch details:\n");

            for (const issue of result.error.issues) {

                console.log(
                    `${issue.path.join(".")}: ${issue.message}`
                );
            }

            process.exitCode = 1;

            return;
        }

        // Get validated and normalized data
        const branchData = result.data;

        // Display branch details for final review
        console.log("\n---------- Review Branch ----------\n");

        console.table({
            Name: branchData.name,
            Address: branchData.address,
            Phone: branchData.phone,
            Email: branchData.email || "Not provided",
            OpeningDate: branchData.openingDate || "Not provided",
            Status: "active"
        });

        // Ask for final confirmation
        const confirmation = await rl.question(
            "\nConfirm branch creation (y/n): "
        );

        // Cancel if confirmation is not provided
        if (confirmation.trim().toLowerCase() !== "y") {

            console.log("\nBranch creation cancelled");

            return;
        }

        // Create branch using the existing service
        const branch = await createNewBranch(branchData);

        // Display successfully created branch
        console.log("\nBranch created successfully!\n");

        console.table({
            BranchCode: branch.branchCode,
            Name: branch.name,
            Address: branch.address,
            Phone: branch.phone,
            Email: branch.email || "Not provided",
            Status: branch.status
        });

    } catch (error) {

        // Handle duplicate branch code errors
        if (error.code === 11000) {

            console.error(
                "\nDuplicate branch code detected. Counter review required."
            );

        } else {

            console.error(
                "\nBranch creation failed:",
                error.message
            );
        }

        process.exitCode = 1;

    } finally {

        // Close the readline interface
        if (rl) {
            rl.close();
        }

        // Close the MongoDB connection
        await disconnectDatabase();
    }
}


// Execute the CLI
main();