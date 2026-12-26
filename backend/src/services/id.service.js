import { getNextSequence } from "../repositories/counter.repository.js";


// Configuration for all supported ID types
const idConfig = {

    branch: {
        prefix: "BR",
        length: 3
    },

    admin: {
        prefix: "ADM",
        length: 4
    },

    student: {
        prefix: "ST",
        length: 4
    },

    payment: {
        prefix: "PAY",
        length: 6
    },

    receipt: {
        prefix: "REC",
        length: 6
    }

};


// Generate a unique ID based on the entity type
export async function generateId(type, session = null) {

    // Reject unsupported ID types before accessing the database
    if (typeof type !== "string" || !Object.hasOwn(idConfig, type)) {
        throw new Error("Invalid ID type");
    }

    // Get the configuration for the requested ID
    const config = idConfig[type];

    // Generate the next sequence number from the database
    const sequence = await getNextSequence(type, session);

    // Ensure the generated sequence is valid
    if (!Number.isSafeInteger(sequence) || sequence <= 0) {
        throw new Error("Invalid generated sequence");
    }

    // Format the sequence with leading zeros
    const formattedSequence = String(sequence).padStart(
        config.length,
        "0"
    );

    // Combine the prefix and formatted sequence
    return `${config.prefix}${formattedSequence}`;
}