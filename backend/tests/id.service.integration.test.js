import "dotenv/config";
import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import counterModel from "../src/models/counter.model.js";

import {
    initializeCounters,
    getNextSequence
} from "../src/repositories/counter.repository.js";

import { generateId } from "../src/services/id.service.js";


// Track whether the test database is connected
let isConnected = false;


// Connect to the isolated test database
before(async () => {

    const { MONGODB_URI, DB_NAME, TEST_DB_NAME } = process.env;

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

    // Ensure the unique counter index exists
    await counterModel.createIndexes();
});


// Reset test counters before each test
beforeEach(async () => {

    await counterModel.deleteMany({});

    await initializeCounters();
});


// Clean up test records and close the connection
after(async () => {

    if (!isConnected) {
        return;
    }

    try {

        await counterModel.deleteMany({});

    } finally {

        await mongoose.disconnect();
    }
});


// Test 1: Initialize all required counters
test("Should initialize all five counters", async () => {

    const counters = await counterModel.find().lean();

    assert.equal(counters.length, 5);

    for (const counter of counters) {
        assert.equal(counter.sequence, 0);
    }
});


// Test 2: Generate all supported ID formats
test("Should generate correct IDs for all entity types", async () => {

    assert.equal(await generateId("branch"), "BR001");

    assert.equal(await generateId("admin"), "ADM0001");

    assert.equal(await generateId("student"), "ST0001");

    assert.equal(await generateId("payment"), "PAY000001");

    assert.equal(await generateId("receipt"), "REC000001");
});


// Test 3: Generate sequential student IDs
test("Should generate sequential student IDs", async () => {

    assert.equal(await generateId("student"), "ST0001");

    assert.equal(await generateId("student"), "ST0002");

    assert.equal(await generateId("student"), "ST0003");
});


// Test 4: Counters should remain independent
test("Different entity counters should be independent", async () => {

    await generateId("student");
    await generateId("student");

    assert.equal(await generateId("admin"), "ADM0001");

    assert.equal(await generateId("branch"), "BR001");

    assert.equal(await generateId("student"), "ST0003");
});


// Test 5: Reject invalid ID types
test("Should reject unsupported ID types", async () => {

    await assert.rejects(
        generateId("teacher"),
        /Invalid ID type/
    );

    await assert.rejects(
        generateId("__proto__"),
        /Invalid ID type/
    );

    await assert.rejects(
        generateId(null),
        /Invalid ID type/
    );
});


// Test 6: Reject invalid repository counter names
test("Repository should reject unsupported counter names", async () => {

    await assert.rejects(
        getNextSequence("unknown"),
        /Invalid counter name/
    );
});


// Test 7: Initialization must not reset existing counters
test("Reinitialization should preserve existing sequences", async () => {

    await generateId("student");
    await generateId("student");

    await initializeCounters();

    assert.equal(await generateId("student"), "ST0003");

    assert.equal(await counterModel.countDocuments(), 5);
});


// Test 8: ID length should expand automatically
test("Should expand ID length when required", async () => {

    await counterModel.updateOne(
        { name: "student" },
        { $set: { sequence: 9999 } }
    );

    assert.equal(await generateId("student"), "ST10000");
});


// Test 9: Concurrent ID generation
test("Should generate 50 unique IDs concurrently", async () => {

    const requests = Array.from(
        { length: 50 },
        () => generateId("student")
    );

    const ids = await Promise.all(requests);

    // Verify all requests completed
    assert.equal(ids.length, 50);

    // Verify there are no duplicate IDs
    assert.equal(new Set(ids).size, 50);

    // Verify all expected IDs were generated
    const expectedIds = Array.from(
        { length: 50 },
        (_, index) => {
            return `ST${String(index + 1).padStart(4, "0")}`;
        }
    );

    assert.deepEqual(ids.sort(), expectedIds);

    // Verify the final database sequence
    const counter = await counterModel.findOne({
        name: "student"
    }).lean();

    assert.equal(counter.sequence, 50);
});


// Test 10: Unique database index
test("Database should reject duplicate counter names", async () => {

    await assert.rejects(
        counterModel.create({
            name: "student",
            sequence: 0
        }),
        (error) => error.code === 11000
    );
});


// Test 11: Missing counter
test("Should reject ID generation for a missing counter", async () => {

    await counterModel.deleteOne({
        name: "student"
    });

    await assert.rejects(
        generateId("student"),
        /Counter unavailable or sequence limit reached/
    );
});


// Test 12: Sequence overflow protection
test("Should prevent sequence overflow", async () => {

    await counterModel.updateOne(
        { name: "student" },
        {
            $set: {
                sequence: Number.MAX_SAFE_INTEGER - 1
            }
        }
    );

    const id = await generateId("student");

    assert.equal(
        id,
        `ST${Number.MAX_SAFE_INTEGER}`
    );

    // The next increment must fail
    await assert.rejects(
        generateId("student"),
        /Counter unavailable or sequence limit reached/
    );

    // Verify the sequence did not exceed the safe limit
    const counter = await counterModel.findOne({
        name: "student"
    }).lean();

    assert.equal(
        counter.sequence,
        Number.MAX_SAFE_INTEGER
    );
});


// Test 13: Transaction commit
test("Should preserve sequence after transaction commit", async () => {

    const session = await mongoose.startSession();

    try {

        await session.withTransaction(async () => {

            const id = await generateId("student", session);

            assert.equal(id, "ST0001");
        });

    } finally {

        await session.endSession();
    }

    assert.equal(await generateId("student"), "ST0002");
});


// Test 14: Transaction rollback
test("Should rollback sequence when transaction fails", async () => {

    const session = await mongoose.startSession();

    try {

        await assert.rejects(
            session.withTransaction(async () => {

                const id = await generateId("student", session);

                assert.equal(id, "ST0001");

                // Simulate a failed business operation
                throw new Error("Simulated transaction failure");
            }),
            /Simulated transaction failure/
        );

    } finally {

        await session.endSession();
    }

    // The failed transaction should not consume the ID
    assert.equal(await generateId("student"), "ST0001");
});