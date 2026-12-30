import test from "node:test";
import assert from "node:assert/strict";

import {
    hashPassword,
    verifyPassword,
    generatePassword,
    generateStudentPassword
} from "../src/services/password.service.js";

import {
    passwordSchema,
    studentDefaultPasswordSchema
} from "../src/validators/password.validator.js";


// Dummy password used only for testing
const testPassword = "Example@2026";

// Reuse a test hash to avoid unnecessary bcrypt operations
const testHash = await hashPassword(testPassword);


// ==========================================
// PASSWORD HASHING TESTS
// ==========================================


// Test 1: Password should be hashed
test("should hash a plain text password", () => {

    assert.notEqual(testHash, testPassword);

    assert.equal(testHash.length, 60);
});


// Test 2: Bcrypt cost factor should be 12
test("should use bcrypt cost factor 12", () => {

    assert.match(testHash, /^\$2[ab]\$12\$/);
});


// Test 3: Same password should produce different hashes
test("should generate different hashes for the same password", async () => {

    const secondHash = await hashPassword(testPassword);

    assert.notEqual(testHash, secondHash);
});


// Test 4: Empty password should be rejected
test("should reject an empty password", async () => {

    await assert.rejects(
        hashPassword(""),
        /Invalid password/
    );
});


// Test 5: Non-string password should be rejected
test("should reject a non-string password", async () => {

    await assert.rejects(
        hashPassword(123456),
        /Invalid password/
    );
});


// Test 6: Password exceeding 72 bytes should be rejected
test("should reject passwords exceeding 72 bytes", async () => {

    const password = "A".repeat(73);

    await assert.rejects(
        hashPassword(password),
        /Password cannot exceed 72 bytes/
    );
});


// ==========================================
// PASSWORD VERIFICATION TESTS
// ==========================================


// Test 7: Correct password
test("should verify the correct password", async () => {

    const result = await verifyPassword(
        testPassword,
        testHash
    );

    assert.equal(result, true);
});


// Test 8: Incorrect password
test("should reject an incorrect password", async () => {

    const result = await verifyPassword(
        "Wrong@Password2026",
        testHash
    );

    assert.equal(result, false);
});


// Test 9: Empty password
test("should reject an empty verification password", async () => {

    const result = await verifyPassword("", testHash);

    assert.equal(result, false);
});


// Test 10: Missing hash
test("should reject a missing password hash", async () => {

    const result = await verifyPassword(
        testPassword,
        null
    );

    assert.equal(result, false);
});


// Test 11: Non-string password
test("should reject a non-string verification password", async () => {

    const result = await verifyPassword(
        123456,
        testHash
    );

    assert.equal(result, false);
});


// Test 12: Prevent bcrypt password truncation
test("should prevent bcrypt password truncation", async () => {

    const password = "A".repeat(72);

    const hash = await hashPassword(password);

    assert.equal(
        await verifyPassword(password, hash),
        true
    );

    assert.equal(
        await verifyPassword(password + "B", hash),
        false
    );
});


// ==========================================
// ADMIN AND OWNER PASSWORD GENERATION
// ==========================================


// Test 13: Admin password
test("should generate a valid admin password", () => {

    const password = generatePassword("admin");

    assert.equal(password.length, 16);

    assert.equal(
        passwordSchema.safeParse(password).success,
        true
    );
});


// Test 14: Owner password
test("should generate a valid owner password", () => {

    const password = generatePassword("owner");

    assert.equal(password.length, 16);

    assert.equal(
        passwordSchema.safeParse(password).success,
        true
    );
});


// Test 15: Generated passwords should follow security policy
test("should generate valid random staff passwords", () => {

    for (const role of ["admin", "owner"]) {

        const passwords = new Set();

        for (let i = 0; i < 100; i++) {

            const password = generatePassword(role);

            assert.equal(
                passwordSchema.safeParse(password).success,
                true
            );

            passwords.add(password);
        }

        // Basic randomness sanity check
        assert.equal(passwords.size, 100);
    }
});


// Test 16: Unsupported roles
test("should reject unsupported password generation roles", () => {

    const invalidRoles = [
        "teacher",
        "student",
        "constructor",
        "__proto__",
        null
    ];

    for (const role of invalidRoles) {

        assert.throws(
            () => generatePassword(role),
            /Invalid user role/
        );
    }
});


// Test 17: Generated staff password hashing
test("should hash and verify a generated staff password", async () => {

    const password = generatePassword("admin");

    const hash = await hashPassword(password);

    assert.equal(
        await verifyPassword(password, hash),
        true
    );
});


// ==========================================
// STUDENT PASSWORD GENERATION
// ==========================================


// Test 18: Standard student password
test("should generate a student password using name and ID", () => {

    const password = generateStudentPassword(
        "Rahul Sharma",
        "ST0001"
    );

    assert.equal(password, "Rahul@ST0001");
});


// Test 19: Short student name
test("should support short student names", () => {

    const password = generateStudentPassword(
        "Om Patil",
        "ST0002"
    );

    assert.equal(password, "Om@ST0002");
});


// Test 20: Normalize student name capitalization
test("should normalize student name capitalization", () => {

    const password = generateStudentPassword(
        "  PRIYA YADAV  ",
        "ST0003"
    );

    assert.equal(password, "Priya@ST0003");
});


// Test 21: Unicode student name
test("should support Unicode student names", () => {

    const password = generateStudentPassword(
        "राहुल शर्मा",
        "ST0004"
    );

    assert.equal(password, "राहुल@ST0004");
});


// Test 22: Long student name
test("should keep long student passwords within 72 bytes", () => {

    const password = generateStudentPassword(
        "A".repeat(100),
        "ST0005"
    );

    assert.ok(
        Buffer.byteLength(password, "utf8") <= 72
    );

    assert.equal(
        password.endsWith("@ST0005"),
        true
    );

    assert.equal(
        studentDefaultPasswordSchema.safeParse(password).success,
        true
    );
});


// Test 23: Invalid student name
test("should reject invalid student names", () => {

    for (const name of ["", "   ", null, 123]) {

        assert.throws(
            () => generateStudentPassword(name, "ST0001"),
            /Invalid student name/
        );
    }
});


// Test 24: Invalid student ID
test("should reject invalid student IDs", () => {

    const invalidIds = [
        "ADM0001",
        "ST001",
        "STABC",
        "st0001",
        null
    ];

    for (const studentId of invalidIds) {

        assert.throws(
            () => generateStudentPassword("Rahul", studentId),
            /Invalid student ID/
        );
    }
});


// Test 25: Expanded student ID
test("should support student IDs exceeding four digits", () => {

    const password = generateStudentPassword(
        "Rahul Sharma",
        "ST10000"
    );

    assert.equal(password, "Rahul@ST10000");
});


// Test 26: Student password hashing and verification
test("should hash and verify a default student password", async () => {

    const password = generateStudentPassword(
        "Om Patil",
        "ST0002"
    );

    const hash = await hashPassword(password);

    assert.notEqual(password, hash);

    assert.equal(
        await verifyPassword(password, hash),
        true
    );

    assert.equal(
        await verifyPassword("Wrong@ST0002", hash),
        false
    );
});