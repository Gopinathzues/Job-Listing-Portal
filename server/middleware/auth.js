// server/middleware/auth.js

const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler"); // Used for clean error handling
const User = require("../models/User"); // <-- 1. IMPORT THE USER MODEL (Adjust path if needed)

const protect = asyncHandler(async (req, res, next) => {
    // 1. Check for token in headers
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

    if (!token) {
        res.status(401);
        throw new Error("Not authorized, no token");
    }

    try {
        // 2. Verify token and get user ID
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id; // Assuming your token payload uses 'id'

        // 3. FETCH THE USER FROM THE DATABASE (This is the critical missing step!)
        const user = await User.findById(userId).select("-password");

        if (!user) {
            res.status(401);
            throw new Error("Not authorized, user not found");
        }

        // 4. Attach the full user document (including role) to the request object
        req.user = user; 

        next(); // Proceed to the controller
    } catch (error) {
        // This handles both JWT verification failure and async handler errors
        console.error("Authentication Error:", error.message);
        res.status(401);
        throw new Error("Not authorized, token failed");
    }
});

module.exports = { protect };