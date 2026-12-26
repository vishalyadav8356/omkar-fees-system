import mongoose from "mongoose";

import { createBranchSchema } from "../validators/branch.validator.js";

import { createBranch } from "../repositories/branch.repository.js";

import { generateId } from "./id.service.js";


// Create a new branch with validated data
export async function createNewBranch(input) {

    // Validate and normalize branch input
    const validatedData = createBranchSchema.parse(input);

    // Start a MongoDB session
    const session = await mongoose.startSession();

    try {

        // Execute branch creation inside a transaction
        const branch = await session.withTransaction(async () => {

            // Generate a unique branch code
            const branchCode = await generateId(
                "branch",
                session
            );

            // Prepare branch data for the database
            const branchData = {
                branchCode,
                name: validatedData.name,
                address: validatedData.address,
                phone: validatedData.phone,
                email: validatedData.email,

                openingDate: validatedData.openingDate
                    ? new Date(validatedData.openingDate)
                    : null,

                status: "active"
            };

            // Save the branch using the repository
            const createdBranch = await createBranch(
                branchData,
                session
            );

            return createdBranch;
        });

        // Return the branch only after successful commit
        return branch;

    } finally {

        // Always release the MongoDB session
        await session.endSession();
    }
}