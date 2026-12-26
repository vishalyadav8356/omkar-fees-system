import { z } from "zod";


// Validate branch creation input
export const createBranchSchema = z.strictObject({

    // Branch name is required
    name: z.string()
        .trim()
        .min(1, "Branch name is required")
        .max(100, "Branch name cannot exceed 100 characters"),

    // Complete branch address is required
    address: z.string()
        .trim()
        .min(1, "Branch address is required")
        .max(500, "Branch address cannot exceed 500 characters"),

    // Validate Indian mobile number
    phone: z.string()
        .trim()
        .regex(
            /^[6-9]\d{9}$/,
            "Enter a valid 10-digit mobile number"
        ),

    // Branch email is optional
    // Convert an empty email to undefined
    email: z.preprocess(
        (value) => {
            if (typeof value === "string" && value.trim() === "") {
                return undefined;
            }

            return value;
        },
        z.string()
            .trim()
            .toLowerCase()
            .max(254, "Email cannot exceed 254 characters")
            .pipe(z.email("Enter a valid email address"))
            .optional()
    ),

    // Branch opening date is optional
    // Accept a valid date in YYYY-MM-DD format
    openingDate: z.preprocess(
        (value) => {
            if (typeof value === "string") {
                return value.trim() || undefined;
            }

            return value;
        },
        z.iso.date("Enter a valid date in YYYY-MM-DD format")
            .optional()
    )

});