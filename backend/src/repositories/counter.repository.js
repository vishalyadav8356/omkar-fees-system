import counterModel from "../models/counter.model.js";


// Generate the next sequence number atomically
export async function getNextSequence(name, session = null) {

    // Find the counter and increment its sequence
    const counter = await counterModel.findOneAndUpdate(
        {
            name,
            sequence: {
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
            upsert: true,
            session,
            projection: {
                sequence: 1,
                _id: 0
            }
        }
    ).lean();

    // Return only the generated sequence number
    return counter.sequence;
}