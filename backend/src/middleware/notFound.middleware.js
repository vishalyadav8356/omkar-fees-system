// Handle requests for routes that do not exist
export function notFoundMiddleware(req, res) {

    return res.status(404).json({
        message: "Route not found",
        success: false
    });
}