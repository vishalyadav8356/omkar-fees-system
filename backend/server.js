import "dotenv/config";
import app from "./src/app.js";
import { connectDatabase } from "./src/config/database.js";

// Get the server port from environment variables
const PORT = Number(process.env.PORT || 3000);

// Start the application
async function startServer() {

    try {

        // Validate required frontend configuration
        if (!process.env.FRONTEND_URL) {
            throw new Error("FRONTEND_URL is missing");
        }

        // Validate the server port
        if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
            throw new Error("Invalid server port");
        }

        // Connect to MongoDB before starting the server
        await connectDatabase();

        // Start the HTTP server
        const server = app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV}`);
        });

        // Handle HTTP server startup errors
        server.on("error", (error) => {
            console.error("HTTP server error:", error.code);
            process.exit(1);
        });

    } catch (error) {

        // Log safe startup error information
        console.error("Application startup failed:", error.name);

        // Stop the application if startup fails
        process.exit(1);
    }
}

// Initialize the application
startServer();