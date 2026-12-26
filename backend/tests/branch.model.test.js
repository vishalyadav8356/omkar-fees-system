import test from "node:test";
import assert from "node:assert/strict";
import branchModel from "../src/models/branch.model.js";


// Common dummy branch data for testing
const branchData = {
    branchCode: "BR001",
    name: "Test Branch",
    address: "Test Address, Mumbai",
    phone: "9876543210",
    email: "branch@example.com"
};


// Test 1: Valid branch
test("Valid branch should pass validation", async () => {

    const branch = new branchModel(branchData);

    await branch.validate();
});


// Test 2: Branch without optional email
test("Branch without email should pass validation", async () => {

    const branch = new branchModel({
        ...branchData,
        email: undefined
    });

    await branch.validate();
});


// Test 3: Missing branch code
test("Branch without branch code should fail validation", async () => {

    const branch = new branchModel({
        ...branchData,
        branchCode: undefined
    });

    await assert.rejects(
        branch.validate(),
        (error) => Boolean(error.errors?.branchCode)
    );
});


// Test 4: Invalid branch code format
test("Invalid branch code should fail validation", async () => {

    const branch = new branchModel({
        ...branchData,
        branchCode: "ABC001"
    });

    await assert.rejects(
        branch.validate(),
        (error) => Boolean(error.errors?.branchCode)
    );
});


// Test 5: Missing branch name
test("Branch without name should fail validation", async () => {

    const branch = new branchModel({
        ...branchData,
        name: undefined
    });

    await assert.rejects(
        branch.validate(),
        (error) => Boolean(error.errors?.name)
    );
});


// Test 6: Missing branch address
test("Branch without address should fail validation", async () => {

    const branch = new branchModel({
        ...branchData,
        address: undefined
    });

    await assert.rejects(
        branch.validate(),
        (error) => Boolean(error.errors?.address)
    );
});


// Test 7: Missing phone number
test("Branch without phone should fail validation", async () => {

    const branch = new branchModel({
        ...branchData,
        phone: undefined
    });

    await assert.rejects(
        branch.validate(),
        (error) => Boolean(error.errors?.phone)
    );
});


// Test 8: Invalid phone number
test("Invalid phone number should fail validation", async () => {

    const branch = new branchModel({
        ...branchData,
        phone: "12345"
    });

    await assert.rejects(
        branch.validate(),
        (error) => Boolean(error.errors?.phone)
    );
});


// Test 9: Invalid branch status
test("Invalid branch status should fail validation", async () => {

    const branch = new branchModel({
        ...branchData,
        status: "deleted"
    });

    await assert.rejects(
        branch.validate(),
        (error) => Boolean(error.errors?.status)
    );
});


// Test 10: Default branch values
test("Branch should have correct default values", () => {

    const branch = new branchModel(branchData);

    assert.equal(branch.status, "active");
    assert.equal(branch.openingDate, null);
});


// Test 11: Normalize branch code and email
test("Branch code and email should be normalized", async () => {

    const branch = new branchModel({
        ...branchData,
        branchCode: " br001 ",
        email: " BRANCH@EXAMPLE.COM "
    });

    await branch.validate();

    assert.equal(branch.branchCode, "BR001");
    assert.equal(branch.email, "branch@example.com");
});


// Test 12: Inactive branch status
test("Inactive branch should pass validation", async () => {

    const branch = new branchModel({
        ...branchData,
        status: "inactive"
    });

    await branch.validate();
});