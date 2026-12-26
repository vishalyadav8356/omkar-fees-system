import "dotenv/config";

import test, {
    before,
    after,
    beforeEach
} from "node:test";

import assert from "node:assert/strict";
import mongoose from "mongoose";

import branchModel from "../src/models/branch.model.js";
import counterModel from "../src/models/counter.model.js";

import {
    initializeCounters
} from "../src/repositories/counter.repository.js";

import {
    createNewBranch
} from "../src/services/branch.service.js";


// Common test branch data
const branchData = {
    name: "Main Branch",
    address: "Mumbai, Maharashtra",
    phone: "9876543210",
    email: "branch@example.com",
    openingDate: "2026-04-01"
};


// Track database connection status
let isConnected = false;


// Connect to the test database before running tests
before(async () => {

    const {
        MONGODB_URI,
        DB_NAME,
        TEST_DB_NAME
    } = process.env;

    // Protect the development database
    if (
        !MONGODB_URI ||
        !DB_NAME ||
        TEST_DB_NAME !== "omkar_tutorials_test" ||
        TEST_DB_NAME === DB_NAME
    ) {
        throw new Error(
            "Invalid test database configuration"
        );
    }

    // Connect only to the test database
    await mongoose.connect(MONGODB_URI, {
        dbName: TEST_DB_NAME,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000
    });

    // Verify the actual connected database
    if (mongoose.connection.name !== TEST_DB_NAME) {

        await mongoose.disconnect();

        throw new Error(
            "Unsafe test database connection"
        );
    }

    isConnected = true;

    // Ensure required unique indexes exist
    await branchModel.createIndexes();
    await counterModel.createIndexes();
});


// Reset test data before every test
beforeEach(async () => {

    await branchModel.deleteMany({});
    await counterModel.deleteMany({});

    // Initialize all counters with sequence zero
    await initializeCounters();
});


// Clean test database after all tests
after(async () => {

    if (!isConnected) {
        return;
    }

    try {

        await branchModel.deleteMany({});
        await counterModel.deleteMany({});

    } finally {

        await mongoose.disconnect();
    }
});


// Test 1: Complete branch creation
test("Should create a branch successfully", async () => {

    const branch = await createNewBranch(branchData);

    assert.ok(branch._id);
    assert.equal(branch.name, branchData.name);
    assert.equal(branch.address, branchData.address);
    assert.equal(branch.phone, branchData.phone);
    assert.equal(branch.email, branchData.email);

    // Verify branch actually exists in MongoDB
    const savedBranch = await branchModel.findById(
        branch._id
    ).lean();

    assert.ok(savedBranch);
    assert.equal(savedBranch.name, branchData.name);

    assert.ok(savedBranch.createdAt);
    assert.ok(savedBranch.updatedAt);
});


// Test 2: Automatic branch code generation
test("Should generate branch code automatically", async () => {

    const branch = await createNewBranch(branchData);

    assert.equal(branch.branchCode, "BR001");

    // Verify counter was updated
    const counter = await counterModel.findOne({
        name: "branch"
    }).lean();

    assert.equal(counter.sequence, 1);
});


// Test 3: Sequential branch codes
test("Should generate sequential branch codes", async () => {

    const firstBranch = await createNewBranch(branchData);

    const secondBranch = await createNewBranch({
        ...branchData,
        name: "Second Branch"
    });

    const thirdBranch = await createNewBranch({
        ...branchData,
        name: "Third Branch"
    });

    assert.equal(firstBranch.branchCode, "BR001");
    assert.equal(secondBranch.branchCode, "BR002");
    assert.equal(thirdBranch.branchCode, "BR003");

    const totalBranches = await branchModel.countDocuments();

    assert.equal(totalBranches, 3);
});


// Test 4: Input normalization
test("Should normalize branch input", async () => {

    const branch = await createNewBranch({
        ...branchData,
        name: "  Main Branch  ",
        address: "  Mumbai  ",
        phone: " 9876543210 ",
        email: " BRANCH@EXAMPLE.COM "
    });

    assert.equal(branch.name, "Main Branch");
    assert.equal(branch.address, "Mumbai");
    assert.equal(branch.phone, "9876543210");
    assert.equal(branch.email, "branch@example.com");
});


// Test 5: Optional fields
test("Should create branch without optional fields", async () => {

    const branch = await createNewBranch({
        name: "Main Branch",
        address: "Mumbai",
        phone: "9876543210"
    });

    assert.equal(branch.email, undefined);
    assert.equal(branch.openingDate, null);
});


// Test 6: Default branch status
test("Should set branch status to active", async () => {

    const branch = await createNewBranch(branchData);

    assert.equal(branch.status, "active");
});


// Test 7: Opening date conversion
test("Should convert opening date into Date", async () => {

    const branch = await createNewBranch(branchData);

    assert.ok(branch.openingDate instanceof Date);

    assert.equal(
        branch.openingDate.toISOString(),
        "2026-04-01T00:00:00.000Z"
    );
});


// Test 8: Invalid input protection
test("Should reject invalid branch input", async () => {

    await assert.rejects(
        () => createNewBranch({
            ...branchData,
            phone: "12345"
        }),
        {
            name: "ZodError"
        }
    );

    // Invalid input must not create a branch
    const totalBranches = await branchModel.countDocuments();

    assert.equal(totalBranches, 0);

    // Invalid input must not consume a branch ID
    const counter = await counterModel.findOne({
        name: "branch"
    }).lean();

    assert.equal(counter.sequence, 0);
});


// Test 9: Reject manually provided branch code
test("Should reject manually provided branch code", async () => {

    await assert.rejects(
        () => createNewBranch({
            ...branchData,
            branchCode: "BR999"
        }),
        {
            name: "ZodError"
        }
    );

    assert.equal(
        await branchModel.countDocuments(),
        0
    );
});


// Test 10: Reject manually provided status
test("Should reject manually provided branch status", async () => {

    await assert.rejects(
        () => createNewBranch({
            ...branchData,
            status: "inactive"
        }),
        {
            name: "ZodError"
        }
    );

    assert.equal(
        await branchModel.countDocuments(),
        0
    );
});


// Test 11: Transaction rollback
test("Should rollback counter when branch creation fails", async () => {

    // Create an existing branch with BR001
    // Counter sequence intentionally remains zero
    await branchModel.create({
        ...branchData,
        branchCode: "BR001"
    });

    // Service will generate BR001 again
    // MongoDB unique index must reject duplicate code
    await assert.rejects(
        () => createNewBranch(branchData),
        {
            code: 11000
        }
    );

    // Only the original branch should exist
    const totalBranches = await branchModel.countDocuments();

    assert.equal(totalBranches, 1);

    // Counter increment must also be rolled back
    const counter = await counterModel.findOne({
        name: "branch"
    }).lean();

    assert.equal(counter.sequence, 0);
});


// Test 12: Missing counter protection
test("Should reject branch creation if counter is missing", async () => {

    // Remove only the branch counter
    await counterModel.deleteOne({
        name: "branch"
    });

    await assert.rejects(
        () => createNewBranch(branchData),
        /Counter unavailable or sequence limit reached/
    );

    // No branch should be created
    assert.equal(
        await branchModel.countDocuments(),
        0
    );

    // Missing counter must not be recreated automatically
    const counter = await counterModel.findOne({
        name: "branch"
    }).lean();

    assert.equal(counter, null);
});


// Test 13: Concurrent branch creation
test("Should create unique branches concurrently", async () => {

    // Create five branches at the same time
    const requests = Array.from(
        { length: 5 },
        (_, index) => createNewBranch({
            ...branchData,
            name: `Branch ${index + 1}`
        })
    );

    const branches = await Promise.all(requests);

    // Extract all generated branch codes
    const branchCodes = branches.map(
        (branch) => branch.branchCode
    );

    // Verify no duplicate branch codes
    assert.equal(
        new Set(branchCodes).size,
        5
    );

    // Verify all expected codes were generated
    assert.deepEqual(
        branchCodes.sort(),
        [
            "BR001",
            "BR002",
            "BR003",
            "BR004",
            "BR005"
        ]
    );

    assert.equal(
        await branchModel.countDocuments(),
        5
    );

    // Verify final counter sequence
    const counter = await counterModel.findOne({
        name: "branch"
    }).lean();

    assert.equal(counter.sequence, 5);
});