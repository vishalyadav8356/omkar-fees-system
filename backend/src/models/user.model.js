import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    // Full name of the user
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    // Email is required for admin and owner
    // Student email is optional
    email: {
        type: String,
        required: function () {
            return this.role === "admin" || this.role === "owner";
        },
        trim: true,
        lowercase: true,
        maxlength: 254
    },

    // Permanent student login ID
    studentId: {
        type: String,
        required: function () {
            return this.role === "student";
        },
        trim: true,
        uppercase: true,
        match: /^ST\d{4,}$/
    },

    // Unique administrator ID
    adminId: {
        type: String,
        required: function () {
            return this.role === "admin";
        },
        trim: true,
        uppercase: true,
        match: /^ADM\d{4,}$/
    },

    // Branch assigned to the administrator
    branchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Branch",
        required: function () {
            return this.role === "admin";
        }
    },

    // Store only the hashed password
    password: {
        type: String,
        required: true,
        select: false
    },

    // Role determines user permissions
    role: {
        type: String,
        enum: ["admin", "owner", "student"],
        required: true,
        immutable: true
    },

    // Google login is available only for students
    googleId: {
        type: String,
        trim: true,
        select: false
    },

    // Email verification status
    isEmailVerified: {
        type: Boolean,
        default: false
    },

    // Current account status
    status: {
        type: String,
        enum: ["active", "inactive", "suspended"],
        default: "active"
    },

    // Track unsuccessful login attempts
    failedLoginAttempts: {
        type: Number,
        default: 0,
        min: 0,
        select: false
    },

    // Temporarily restrict login after failed attempts
    lockUntil: {
        type: Date,
        default: null,
        select: false
    },

    // Force password change when required
    mustChangePassword: {
        type: Boolean,
        default: false
    },

    // Expiry time for temporary staff passwords
    temporaryPasswordExpiresAt: {
        type: Date,
        default: null,
        select: false
    },

    // Track the last password change
    passwordChangedAt: {
        type: Date,
        default: Date.now,
        select: false
    },

    // Track the last successful login
    lastLoginAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});


// Prevent duplicate email addresses
userSchema.index(
    { email: 1 },
    {
        unique: true,
        partialFilterExpression: {
            email: { $type: "string" }
        }
    }
);


// Prevent duplicate student IDs
userSchema.index(
    { studentId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            studentId: { $type: "string" }
        }
    }
);


// Prevent duplicate administrator IDs
userSchema.index(
    { adminId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            adminId: { $type: "string" }
        }
    }
);


// Prevent duplicate linked Google accounts
userSchema.index(
    { googleId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            googleId: { $type: "string" }
        }
    }
);


// Allow only one active administrator per branch
userSchema.index(
    { branchId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            role: "admin",
            status: "active"
        }
    }
);


// Create the user model
const userModel = mongoose.model("User", userSchema);

export default userModel;