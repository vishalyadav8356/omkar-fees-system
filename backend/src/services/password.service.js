import bcrypt from "bcrypt";
import { randomInt } from "node:crypto";

import {
    passwordSchema,
      studentDefaultPasswordSchema
} from "../validators/password.validator.js";

// Password hashing cost factor
const SALT_ROUNDS = 12;

// Password length based on user role
const PASSWORD_LENGTH = {
    owner: 16,
    admin: 16,
};


// Character groups used for password generation
const UPPERCASE = "ABCDEFGHJKLMNPQRSTUVWXYZ";

const LOWERCASE = "abcdefghjkmnpqrstuvwxyz";

const NUMBERS = "23456789";

const SPECIAL_CHARACTERS = "@#$%&*!";


// Combine all allowed password characters
const ALL_CHARACTERS =
    UPPERCASE +
    LOWERCASE +
    NUMBERS +
    SPECIAL_CHARACTERS;


// Hash a plain text password
export async function hashPassword(password) {

    // Ensure password is a non-empty string
    if (typeof password !== "string" || password.length === 0) {
        throw new Error("Invalid password");
    }

    // Bcrypt supports a maximum of 72 password bytes
    if (Buffer.byteLength(password, "utf8") > 72) {
        throw new Error("Password cannot exceed 72 bytes");
    }

    // Generate a secure password hash
    const hashedPassword = await bcrypt.hash(
        password,
        SALT_ROUNDS
    );

    return hashedPassword;
}


// Compare a plain text password with its stored hash
export async function verifyPassword(password, hashedPassword) {

    // Reject invalid password input
    if (typeof password !== "string" || password.length === 0) {
        return false;
    }

    // Prevent bcrypt password truncation
    if (Buffer.byteLength(password, "utf8") > 72) {
        return false;
    }

    // Ensure stored password hash exists
    if (
        typeof hashedPassword !== "string" ||
        hashedPassword.length === 0
    ) {
        return false;
    }

    // Compare entered password with stored hash
    const isPasswordValid = await bcrypt.compare(
        password,
        hashedPassword
    );

    return isPasswordValid;
}


// Select a cryptographically secure random character
function getRandomCharacter(characters) {

    const randomIndex = randomInt(characters.length);

    return characters[randomIndex];
}


// Shuffle password characters securely
function shuffleCharacters(characters) {

    for (let i = characters.length - 1; i > 0; i--) {

        // Generate a random index between zero and i
        const j = randomInt(i + 1);

        // Swap characters
        [characters[i], characters[j]] = [
            characters[j],
            characters[i]
        ];
    }

    return characters.join("");
}


// Generate a secure password based on user role
export function generatePassword(role) {

    // Reject unsupported user roles
    if (
        typeof role !== "string" ||
        !Object.hasOwn(PASSWORD_LENGTH, role)
    ) {
        throw new Error("Invalid user role");
    }

    // Get required password length
    const length = PASSWORD_LENGTH[role];

    // Ensure every required character group is included
    const characters = [
        getRandomCharacter(UPPERCASE),
        getRandomCharacter(LOWERCASE),
        getRandomCharacter(NUMBERS),
        getRandomCharacter(SPECIAL_CHARACTERS)
    ];

    // Fill remaining positions with random characters
    while (characters.length < length) {

        characters.push(
            getRandomCharacter(ALL_CHARACTERS)
        );
    }

    // Shuffle characters to avoid predictable positions
    const password = shuffleCharacters(characters);

    // Ensure generated password follows our security policy
    passwordSchema.parse(password);

    return password;
}

// Generate the default password for a student
export function generateStudentPassword(name, studentId) {

    // Validate student name
    if (typeof name !== "string" || !name.trim()) {
        throw new Error("Invalid student name");
    }

    // Validate student ID
    if (
        typeof studentId !== "string" ||
        !/^ST\d{4,}$/.test(studentId)
    ) {
        throw new Error("Invalid student ID");
    }

    // Extract first name from the full name
    const firstName = name.trim().split(/\s+/)[0];

    // Remove characters other than letters and combining marks
    const cleanName = firstName
        .normalize("NFC")
        .replace(/[^\p{L}\p{M}]/gu, "");

    // Ensure a valid name is available
    if (!/\p{L}/u.test(cleanName)) {
        throw new Error("Invalid student first name");
    }

    // Format the first name
    const characters = Array.from(cleanName.toLowerCase());

    characters[0] = characters[0].toUpperCase();

    let formattedName = characters.join("");

    // Reserve space for the separator and student ID
    const maxNameBytes = 72 - Buffer.byteLength(
        `@${studentId}`,
        "utf8"
    );

    // Shorten unusually long names to fit bcrypt limits
    while (
        formattedName &&
        Buffer.byteLength(formattedName, "utf8") > maxNameBytes
    ) {
        formattedName = Array.from(formattedName)
            .slice(0, -1)
            .join("");
    }

    // Ensure the formatted name is not empty
    if (!formattedName) {
        throw new Error("Unable to generate student password");
    }

    // Generate the default student password
    const password = `${formattedName}@${studentId}`;

    // Validate the generated password
    studentDefaultPasswordSchema.parse(password);

    return password;
}