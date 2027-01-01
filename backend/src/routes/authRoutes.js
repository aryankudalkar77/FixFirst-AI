
const express = require("express");

const router = express.Router();

const { authRateLimiter } = require("../middleware/rateLimitMiddleware");

const {
    registerUser,
    loginUser,
    getMe
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Registration route
router.post("/register", authRateLimiter, registerUser);

// Login route
router.post("/login", authRateLimiter, loginUser);

// Protected route - Get current user
router.get("/me", protect, getMe);

module.exports = router;
