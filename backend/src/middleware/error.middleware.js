// Handle application errors in one place
export function errorMiddleware(err, req, res, next) {

    // Pass the error forward if the response has already started
    if (res.headersSent) {
        return next(err);
    }

    // Handle invalid JSON request bodies
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON request body",
            success: false
        });
    }

    // Handle oversized request bodies
    if (err.type === "entity.too.large") {
        return res.status(413).json({
            message: "Request body is too large",
            success: false
        });
    }

    // Log basic error information
    console.error("Application error:", err.name);

    // Return a safe response for unexpected errors
    return res.status(500).json({
        message: "Internal server error",
        success: false
    });
}