import test from "node:test";
import assert from "node:assert/strict";
import counterModel from "../src/models/counter.model.js";


// Test 1: Valid counter names
test("All supported counter names should pass validation", async () => {

    const names = [
        "branch",
        "admin",
        "student",
        "payment",
        "receipt"
    ];

    for (const name of names) {

        const counter = new counterModel({
            name,
            sequence: 1
        });

        await counter.validate();
    }
});


// Test 2: Default sequence
test("Counter sequence should default to zero", async () => {

    const counter = new counterModel({
        name: "student"
    });

    await counter.validate();

    assert.equal(counter.sequence, 0);
});


// Test 3: Missing counter name
test("Counter without name should fail validation", async () => {

    const counter = new counterModel({
        sequence: 1
    });

    await assert.rejects(
        counter.validate(),
        (error) => Boolean(error.errors?.name)
    );
});


// Test 4: Invalid counter name
test("Invalid counter name should fail validation", async () => {

    const counter = new counterModel({
        name: "unknown",
        sequence: 1
    });

    await assert.rejects(
        counter.validate(),
        (error) => Boolean(error.errors?.name)
    );
});


// Test 5: Negative sequence
test("Negative sequence should fail validation", async () => {

    const counter = new counterModel({
        name: "student",
        sequence: -1
    });

    await assert.rejects(
        counter.validate(),
        (error) => Boolean(error.errors?.sequence)
    );
});


// Test 6: Decimal sequence
test("Decimal sequence should fail validation", async () => {

    const counter = new counterModel({
        name: "student",
        sequence: 10.5
    });

    await assert.rejects(
        counter.validate(),
        (error) => Boolean(error.errors?.sequence)
    );
});


// Test 7: Invalid sequence type
test("Non-numeric sequence should fail validation", async () => {

    const counter = new counterModel({
        name: "student",
        sequence: "abc"
    });

    await assert.rejects(
        counter.validate(),
        (error) => Boolean(error.errors?.sequence)
    );
});


// Test 8: Null sequence
test("Null sequence should fail validation", async () => {

    const counter = new counterModel({
        name: "student",
        sequence: null
    });

    await assert.rejects(
        counter.validate(),
        (error) => Boolean(error.errors?.sequence)
    );
});


// Test 9: Maximum safe integer
test("Maximum safe integer should pass validation", async () => {

    const counter = new counterModel({
        name: "student",
        sequence: Number.MAX_SAFE_INTEGER
    });

    await counter.validate();
});


// Test 10: Unsafe integer
test("Sequence above safe integer limit should fail validation", async () => {

    const counter = new counterModel({
        name: "student",
        sequence: Number.MAX_SAFE_INTEGER + 1
    });

    await assert.rejects(
        counter.validate(),
        (error) => Boolean(error.errors?.sequence)
    );
});


// Test 11: Normalize counter name
test("Counter name should be normalized", async () => {

    const counter = new counterModel({
        name: " STUDENT ",
        sequence: 1
    });

    await counter.validate();

    assert.equal(counter.name, "student");
});


// Test 12: Valid positive sequence
test("Positive integer sequence should pass validation", async () => {

    const counter = new counterModel({
        name: "payment",
        sequence: 1250
    });

    await counter.validate();

    assert.equal(counter.sequence, 1250);
});