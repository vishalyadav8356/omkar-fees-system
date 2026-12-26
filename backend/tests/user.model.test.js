import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import userModel from "../src/models/user.model.js";

// Dummy branch ID for validation testing
const branchId = new mongoose.Types.ObjectId();

// Test data only - never saved to the database
const password = "dummy-password-for-testing";


// Test 1: Valid owner account
test("Owner account should pass validation", async () => {

    const user = new userModel({
        name: "Test Owner",
        email: "owner@example.com",
        password,
        role: "owner"
    });

    await user.validate();
});


// Test 2: Valid admin account
test("Admin account should pass validation", async () => {

    const user = new userModel({
        name: "Test Admin",
        email: "admin@example.com",
        adminId: "ADM0001",
        branchId,
        password,
        role: "admin"
    });

    await user.validate();
});


// Test 3: Student without email
test("Student should pass validation without email", async () => {

    const user = new userModel({
        name: "Test Student",
        studentId: "ST0001",
        password,
        role: "student"
    });

    await user.validate();
});


// Test 4: Admin without email
test("Admin without email should fail validation", async () => {

    const user = new userModel({
        name: "Test Admin",
        adminId: "ADM0001",
        branchId,
        password,
        role: "admin"
    });

    await assert.rejects(
        user.validate(),
        (error) => Boolean(error.errors?.email)
    );
});


// Test 5: Admin without branch
test("Admin without branch should fail validation", async () => {

    const user = new userModel({
        name: "Test Admin",
        email: "admin@example.com",
        adminId: "ADM0001",
        password,
        role: "admin"
    });

    await assert.rejects(
        user.validate(),
        (error) => Boolean(error.errors?.branchId)
    );
});


// Test 6: Admin without admin ID
test("Admin without admin ID should fail validation", async () => {

    const user = new userModel({
        name: "Test Admin",
        email: "admin@example.com",
        branchId,
        password,
        role: "admin"
    });

    await assert.rejects(
        user.validate(),
        (error) => Boolean(error.errors?.adminId)
    );
});


// Test 7: Student without student ID
test("Student without student ID should fail validation", async () => {

    const user = new userModel({
        name: "Test Student",
        password,
        role: "student"
    });

    await assert.rejects(
        user.validate(),
        (error) => Boolean(error.errors?.studentId)
    );
});


// Test 8: Invalid user role
test("Invalid role should fail validation", async () => {

    const user = new userModel({
        name: "Test User",
        password,
        role: "teacher"
    });

    await assert.rejects(
        user.validate(),
        (error) => Boolean(error.errors?.role)
    );
});


// Test 9: Invalid student ID format
test("Invalid student ID should fail validation", async () => {

    const user = new userModel({
        name: "Test Student",
        studentId: "ABC001",
        password,
        role: "student"
    });

    await assert.rejects(
        user.validate(),
        (error) => Boolean(error.errors?.studentId)
    );
});


// Test 10: Default account values
test("User should have correct default values", () => {

    const user = new userModel({
        name: "Test Student",
        studentId: "ST0001",
        password,
        role: "student"
    });

    assert.equal(user.status, "active");
    assert.equal(user.failedLoginAttempts, 0);
    assert.equal(user.isEmailVerified, false);
    assert.equal(user.mustChangePassword, false);
    assert.equal(user.lockUntil, null);
});