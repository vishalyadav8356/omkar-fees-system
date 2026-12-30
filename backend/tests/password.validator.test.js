import test from "node:test";
import assert from "node:assert/strict";

import {
    existingPasswordSchema,
    passwordSchema,
    studentDefaultPasswordSchema,
    changePasswordSchema
} from "../src/validators/password.validator.js";


// ==========================================
// PASSWORD VALIDATION TESTS
// ==========================================


// Test 1: Valid password
test("should accept a valid strong password", () => {

    const result = passwordSchema.safeParse("Example@2026");

    assert.equal(result.success, true);
});


// Test 2: Short password
test("should reject a password shorter than 12 characters", () => {

    const result = passwordSchema.safeParse("Test@1234");

    assert.equal(result.success, false);
});


// Test 3: Missing uppercase letter
test("should reject a password without uppercase letters", () => {

    const result = passwordSchema.safeParse("example@2026");

    assert.equal(result.success, false);
});


// Test 4: Missing lowercase letter
test("should reject a password without lowercase letters", () => {

    const result = passwordSchema.safeParse("EXAMPLE@2026");

    assert.equal(result.success, false);
});


// Test 5: Missing number
test("should reject a password without numbers", () => {

    const result = passwordSchema.safeParse("Example@Password");

    assert.equal(result.success, false);
});


// Test 6: Missing special character
test("should reject a password without special characters", () => {

    const result = passwordSchema.safeParse("ExamplePassword2026");

    assert.equal(result.success, false);
});


// Test 7: Space should not count as a special character
test("should not count spaces as special characters", () => {

    const result = passwordSchema.safeParse("Example Password2026");

    assert.equal(result.success, false);
});


// Test 8: Empty password
test("should reject an empty password", () => {

    const result = existingPasswordSchema.safeParse("");

    assert.equal(result.success, false);
});


// Test 9: Non-string password
test("should reject non-string passwords", () => {

    const result = existingPasswordSchema.safeParse(123456);

    assert.equal(result.success, false);
});


// Test 10: Maximum 72 bytes
test("should accept exactly 72 password bytes", () => {

    const password = "A".repeat(72);

    const result = existingPasswordSchema.safeParse(password);

    assert.equal(result.success, true);
});


// Test 11: Unicode byte length protection
test("should reject Unicode passwords exceeding 72 bytes", () => {

    const password = "é".repeat(37);

    const result = existingPasswordSchema.safeParse(password);

    assert.equal(result.success, false);
});


// Test 12: Password should not be trimmed
test("should preserve password spaces", () => {

    const password = " Example@2026 ";

    const result = passwordSchema.parse(password);

    assert.equal(result, password);
});


// Test 13: Default student passwords
test("should accept valid default student passwords", () => {

    const passwords = [
        "Rahul@ST0001",
        "Om@ST0002",
        "राहुल@ST0003",
        "Priya@ST10000"
    ];

    for (const password of passwords) {

        assert.equal(
            studentDefaultPasswordSchema.safeParse(password).success,
            true
        );
    }
});


// Test 14: Invalid default student passwords
test("should reject invalid default student passwords", () => {

    const passwords = [
        "Rahul123",
        "Rahul@ADM0001",
        "Rahul@ST001",
        "@ST0001",
        "Rahul123@ST0001",
        "Rahul@st0001"
    ];

    for (const password of passwords) {

        assert.equal(
            studentDefaultPasswordSchema.safeParse(password).success,
            false
        );
    }
});


// ==========================================
// CHANGE PASSWORD VALIDATION TESTS
// ==========================================


// Dummy password change input
const changePasswordData = {
    currentPassword: "Om@ST0001",
    newPassword: "New@Password2026",
    confirmPassword: "New@Password2026"
};


// Test 15: Valid password change
test("should accept valid password change data", () => {

    const result = changePasswordSchema.safeParse(
        changePasswordData
    );

    assert.equal(result.success, true);
});


// Test 16: Confirmation mismatch
test("should reject mismatched password confirmation", () => {

    const result = changePasswordSchema.safeParse({
        ...changePasswordData,
        confirmPassword: "Wrong@Password2026"
    });

    assert.equal(result.success, false);
});


// Test 17: Same current and new password
test("should reject reuse of the current password", () => {

    const result = changePasswordSchema.safeParse({
        currentPassword: "Example@2026",
        newPassword: "Example@2026",
        confirmPassword: "Example@2026"
    });

    assert.equal(result.success, false);
});


// Test 18: Weak new password
test("should reject a weak new password", () => {

    const result = changePasswordSchema.safeParse({
        ...changePasswordData,
        newPassword: "Test123",
        confirmPassword: "Test123"
    });

    assert.equal(result.success, false);
});


// Test 19: Unexpected fields
test("should reject unexpected password change fields", () => {

    const result = changePasswordSchema.safeParse({
        ...changePasswordData,
        role: "owner"
    });

    assert.equal(result.success, false);
});