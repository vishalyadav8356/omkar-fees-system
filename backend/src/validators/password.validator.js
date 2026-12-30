import { z } from "zod";


// Password security configuration
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_BYTES = 72;


// Validate an existing password during login or password change
export const existingPasswordSchema = z.string()
    .min(1, "Password is required")
    .refine(
        (password) => Buffer.byteLength(password, "utf8") <= MAX_PASSWORD_BYTES,
        "Password cannot exceed 72 bytes"
    );


// Validate a new password
export const passwordSchema = existingPasswordSchema

    // Check minimum password length
    .min(
        MIN_PASSWORD_LENGTH,
        "Password must contain at least 12 characters"
    )

    // Require an uppercase letter
    .regex(
        /[A-Z]/,
        "Password must contain an uppercase letter"
    )

    // Require a lowercase letter
    .regex(
        /[a-z]/,
        "Password must contain a lowercase letter"
    )

    // Require a number
    .regex(
        /[0-9]/,
        "Password must contain a number"
    )

    // Require a special character
    .regex(
        /[\p{P}\p{S}]/u,
        "Password must contain a special character"
    );


// Validate password change input
export const changePasswordSchema = z.strictObject({

    currentPassword: existingPasswordSchema,

    newPassword: passwordSchema,

    confirmPassword: existingPasswordSchema

})



// Ensure new password and confirm password match
.refine(
    (data) => data.newPassword === data.confirmPassword,
    {
        message: "Passwords do not match",
        path: ["confirmPassword"]
    }
)

// Prevent reuse of the current password
.refine(
    (data) => data.currentPassword !== data.newPassword,
    {
        message: "New password must be different from current password",
        path: ["newPassword"]
    }
);

// Validate automatically generated student passwords
export const studentDefaultPasswordSchema = existingPasswordSchema
    .regex(
        /^[\p{L}\p{M}]+@ST\d{4,}$/u,
        "Invalid default student password format"
    );