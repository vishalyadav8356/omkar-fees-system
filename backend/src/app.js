import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { notFoundMiddleware } from "./middleware/notFound.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";

// Create Express application
const app = express();

// Add security-related HTTP headers
app.use(helmet());

// Log HTTP requests during development
if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev"));
}

// Configure allowed frontend origin
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));

// Parse JSON request bodies
app.use(express.json({
    limit: "100kb"
}));

// Parse URL-encoded form data
app.use(express.urlencoded({
    extended: false,
    limit: "100kb"
}));

// @route GET /api/health
// @desc Check whether the backend server is running
// @access Public
app.get("/api/health", (req, res) => {
    return res.status(200).json({
        message: "Omkar Tutorials server is running",
        success: true
    });
});

// Handle unknown API routes
app.use(notFoundMiddleware);

// Handle application errors
app.use(errorMiddleware);

export default app;