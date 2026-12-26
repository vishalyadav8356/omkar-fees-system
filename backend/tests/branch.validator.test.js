import test from "node:test";
import assert from "node:assert/strict";

import { createBranchSchema } from "../src/validators/branch.validator.js";


// Common valid branch data for testing
const branchData = {
    name: "Main Branch",
    address: "Mumbai, Maharashtra",
    phone: "9876543210",
    email: "branch@example.com",
    openingDate: "2026-04-01"
};


// Test 1: Accept valid branch data
test("Should accept valid branch data", () => {

    const result = createBranchSchema.safeParse(branchData);

    assert.equal(result.success, true);
    assert.deepEqual(result.data, branchData);
});


// Test 2: Accept data without optional fields
test("Should accept branch without optional fields", () => {

    const result = createBranchSchema.safeParse({
        name: branchData.name,
        address: branchData.address,
        phone: branchData.phone
    });

    assert.equal(result.success, true);
    assert.equal(result.data.email, undefined);
    assert.equal(result.data.openingDate, undefined);
});


// Test 3: Reject missing branch name
test("Should reject missing branch name", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        name: undefined
    });

    assert.equal(result.success, false);
});


// Test 4: Reject empty branch name
test("Should reject empty branch name", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        name: "   "
    });

    assert.equal(result.success, false);
});


// Test 5: Reject branch name exceeding maximum length
test("Should reject branch name longer than 100 characters", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        name: "A".repeat(101)
    });

    assert.equal(result.success, false);
});


// Test 6: Reject missing address
test("Should reject missing branch address", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        address: undefined
    });

    assert.equal(result.success, false);
});


// Test 7: Reject empty address
test("Should reject empty branch address", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        address: "   "
    });

    assert.equal(result.success, false);
});


// Test 8: Reject address exceeding maximum length
test("Should reject address longer than 500 characters", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        address: "A".repeat(501)
    });

    assert.equal(result.success, false);
});


// Test 9: Reject missing phone number
test("Should reject missing phone number", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        phone: undefined
    });

    assert.equal(result.success, false);
});


// Test 10: Reject invalid phone numbers
test("Should reject invalid Indian mobile numbers", () => {

    const invalidPhones = [
        "1234567890",
        "987654321",
        "98765432100",
        "abcdefghij",
        "+919876543210",
        "98765 43210",
        ""
    ];

    for (const phone of invalidPhones) {

        const result = createBranchSchema.safeParse({
            ...branchData,
            phone
        });

        assert.equal(
            result.success,
            false,
            `Invalid phone accepted: ${phone}`
        );
    }
});


// Test 11: Reject numeric phone input
test("Should reject phone number provided as a number", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        phone: 9876543210
    });

    assert.equal(result.success, false);
});


// Test 12: Reject invalid email
test("Should reject invalid email address", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        email: "invalid-email"
    });

    assert.equal(result.success, false);
});


// Test 13: Convert empty email to undefined
test("Should normalize empty email to undefined", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        email: "   "
    });

    assert.equal(result.success, true);
    assert.equal(result.data.email, undefined);
});


// Test 14: Normalize input values
test("Should trim input and normalize email", () => {

    const result = createBranchSchema.safeParse({
        name: "  Main Branch  ",
        address: "  Mumbai  ",
        phone: "  9876543210  ",
        email: "  BRANCH@EXAMPLE.COM  ",
        openingDate: "  2026-04-01  "
    });

    assert.equal(result.success, true);

    assert.deepEqual(result.data, {
        name: "Main Branch",
        address: "Mumbai",
        phone: "9876543210",
        email: "branch@example.com",
        openingDate: "2026-04-01"
    });
});


// Test 15: Reject invalid opening dates
test("Should reject invalid opening dates", () => {

    const invalidDates = [
        "2026-02-30",
        "2026-13-01",
        "01/04/2026",
        "2026-2-1",
        "invalid-date",
        "2026-02-29"
    ];

    for (const openingDate of invalidDates) {

        const result = createBranchSchema.safeParse({
            ...branchData,
            openingDate
        });

        assert.equal(
            result.success,
            false,
            `Invalid date accepted: ${openingDate}`
        );
    }
});


// Test 16: Accept a valid leap year date
test("Should accept valid leap year date", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        openingDate: "2028-02-29"
    });

    assert.equal(result.success, true);
});


// Test 17: Normalize empty opening date
test("Should normalize empty opening date to undefined", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        openingDate: ""
    });

    assert.equal(result.success, true);
    assert.equal(result.data.openingDate, undefined);
});


// Test 18: Reject manually provided branch code
test("Should reject manually provided branch code", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        branchCode: "BR999"
    });

    assert.equal(result.success, false);
});


// Test 19: Reject manually provided status
test("Should reject manually provided branch status", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        status: "inactive"
    });

    assert.equal(result.success, false);
});


// Test 20: Reject unauthorized additional fields
test("Should reject unexpected input fields", () => {

    const result = createBranchSchema.safeParse({
        ...branchData,
        role: "owner",
        isAdmin: true
    });

    assert.equal(result.success, false);
});