import "dotenv/config";
import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import branchModel from "../src/models/branch.model.js";

import {
    createBranch,
    findBranchByCode,
    findBranchById
} from "../src/repositories/branch.repository.js";


// Common valid branch data for testing
const branchData = {
    branchCode: "BR001",
    name: "Main Branch",
    address: "Mumbai, Maharashtra",
    phone: "9876543210",
    email: "branch@example.com",
    openingDate: new Date("2026-04-01")
};


// Track whether the test database is connected
let isConnected = false;


// Connect to the isolated test database
before(async () => {

    const {
        MONGODB_URI,
        DB_NAME,
        TEST_DB_NAME
    } = process.env;

    // Prevent accidental use of the development database
    if (
        !MONGODB_URI ||
        TEST_DB_NAME !== "omkar_tutorials_test" ||
        TEST_DB_NAME === DB_NAME
    ) {
        throw new Error("Invalid test database configuration");
    }

    await mongoose.connect(MONGODB_URI, {
        dbName: TEST_DB_NAME,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000
    });

    // Verify the actual connected database
    if (mongoose.connection.name !== TEST_DB_NAME) {

        await mongoose.disconnect();

        throw new Error("Unsafe test database connection");
    }

    isConnected = true;

    // Ensure the branch unique index exists
    await branchModel.createIndexes();
});


// Remove previous test branches before each test
beforeEach(async () => {

    await branchModel.deleteMany({});
});


// Clean up test branches and close the connection
after(async () => {

    if (!isConnected) {
        return;
    }

    try {

        await branchModel.deleteMany({});

    } finally {

        await mongoose.disconnect();
    }
});


// Test 1: Create a valid branch
test("Should create a branch successfully", async () => {

    const branch = await createBranch(branchData);

    assert.ok(branch._id);
    assert.equal(branch.branchCode, "BR001");
    assert.equal(branch.name, "Main Branch");
    assert.equal(branch.address, branchData.address);
    assert.equal(branch.phone, branchData.phone);
    assert.equal(branch.email, branchData.email);

    assert.deepEqual(
        branch.openingDate,
        branchData.openingDate
    );

    assert.ok(branch.createdAt);
    assert.ok(branch.updatedAt);

    // Verify the branch actually exists in MongoDB
    const savedBranch = await branchModel.findById(
        branch._id
    ).lean();

    assert.ok(savedBranch);
    assert.equal(savedBranch.branchCode, "BR001");
});


// Test 2: Verify default branch status
test("Should set branch status to active by default", async () => {

    const branch = await createBranch(branchData);

    assert.equal(branch.status, "active");
});


// Test 3: Create branch without optional fields
test("Should create branch without optional fields", async () => {

    const branch = await createBranch({
        branchCode: "BR001",
        name: "Main Branch",
        address: "Mumbai",
        phone: "9876543210"
    });

    assert.ok(branch._id);
    assert.equal(branch.email, undefined);
    assert.equal(branch.openingDate, null);
});


// Test 4: Find branch by branch code
test("Should find branch using branch code", async () => {

    const createdBranch = await createBranch(branchData);

    const branch = await findBranchByCode("BR001");

    assert.ok(branch);
    assert.equal(branch.branchCode, "BR001");

    assert.equal(
        branch._id.toString(),
        createdBranch._id.toString()
    );
});


// Test 5: Find branch by MongoDB ID
test("Should find branch using MongoDB ID", async () => {

    const createdBranch = await createBranch(branchData);

    const branch = await findBranchById(
        createdBranch._id
    );

    assert.ok(branch);
    assert.equal(branch.name, "Main Branch");
    assert.equal(branch.branchCode, "BR001");

    assert.equal(
        branch._id.toString(),
        createdBranch._id.toString()
    );
});


// Test 6: Return null for unknown branch code
test("Should return null for unknown branch code", async () => {

    const branch = await findBranchByCode("BR999");

    assert.equal(branch, null);
});


// Test 7: Return null for unknown MongoDB ID
test("Should return null for unknown branch ID", async () => {

    const unknownId = new mongoose.Types.ObjectId();

    const branch = await findBranchById(unknownId);

    assert.equal(branch, null);
});


// Test 8: Reject duplicate branch code
test("Should reject duplicate branch codes", async () => {

    await createBranch(branchData);

    await assert.rejects(
        createBranch({
            ...branchData,
            name: "Second Branch"
        }),
        (error) => error.code === 11000
    );

    // Only the original branch should exist
    assert.equal(
        await branchModel.countDocuments(),
        1
    );
});


// Test 9: Reject invalid branch data
test("Should reject invalid branch data", async () => {

    await assert.rejects(
        createBranch({
            ...branchData,
            phone: "12345"
        }),
        (error) => {

            return (
                error.name === "ValidationError" &&
                Boolean(error.errors?.phone)
            );
        }
    );

    // Invalid branch should not be saved
    assert.equal(
        await branchModel.countDocuments(),
        0
    );
});


// Test 10: Verify transaction commit
test("Should save branch after transaction commit", async () => {

    const session = await mongoose.startSession();

    try {

        await session.withTransaction(async () => {

            const branch = await createBranch(
                branchData,
                session
            );

            // Read the branch within the same transaction
            const savedBranch = await findBranchByCode(
                "BR001",
                session
            );

            assert.ok(savedBranch);

            assert.equal(
                savedBranch._id.toString(),
                branch._id.toString()
            );

            // Verify ID lookup also supports transactions
            const branchById = await findBranchById(
                branch._id,
                session
            );

            assert.ok(branchById);
        });

    } finally {

        await session.endSession();
    }

    // Branch should exist after transaction commit
    const branch = await findBranchByCode("BR001");

    assert.ok(branch);
});


// Test 11: Verify transaction rollback
test("Should rollback branch creation on transaction failure", async () => {

    const session = await mongoose.startSession();

    try {

        await assert.rejects(
            session.withTransaction(async () => {

                await createBranch(branchData, session);

                // Verify branch exists inside the transaction
                const branch = await findBranchByCode(
                    "BR001",
                    session
                );

                assert.ok(branch);

                // Simulate a failed business operation
                throw new Error(
                    "Simulated branch creation failure"
                );
            }),
            /Simulated branch creation failure/
        );

    } finally {

        await session.endSession();
    }

    // Branch should not exist after rollback
    const branch = await findBranchByCode("BR001");

    assert.equal(branch, null);

    assert.equal(
        await branchModel.countDocuments(),
        0
    );
});