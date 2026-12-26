import counterModel from "../models/counter.model.js";


// Supported counter names
const counterNames = [
    "branch",
    "admin",
    "student",
    "payment",
    "receipt"
];


// Initialize all required counters
export async function initializeCounters() {

    // Wait for model initialization
    await counterModel.init();

    // Create only missing counters
    for (const name of counterNames) {

        await counterModel.updateOne(
            { name },
            {
                $setOnInsert: {
                    sequence: 0
                }
            },
            {
                upsert: true,
                runValidators: true
            }
        );
    }
}


// Generate the next sequence number atomically
export async function getNextSequence(name, session = null) {

    // Reject unsupported counter names
    if (!counterNames.includes(name)) {
        throw new Error("Invalid counter name");
    }

    // Increment an existing counter within the safe limit
    const counter = await counterModel.findOneAndUpdate(
        {
            name,
            sequence: {
                $gte: 0,
                $lt: Number.MAX_SAFE_INTEGER
            }
        },
        {
            $inc: {
                sequence: 1
            }
        },
        {
            new: true,
            upsert: false,
            session,
            projection: {
                sequence: 1,
                _id: 0
            }
        }
    ).lean();

    // Handle missing or exhausted counters
    if (!counter) {
        throw new Error(
            `Counter unavailable or sequence limit reached: ${name}`
        );
    }

    return counter.sequence;
}