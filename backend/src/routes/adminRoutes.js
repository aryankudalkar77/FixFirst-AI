
const express = require("express");
const router = express.Router();

const { protect, adminOnly } = require("../middleware/authMiddleware");

const {
    getAdminAnalytics,
    getAllUsers,
    getAllFeedback,
    updateUserStatus,
    deleteUser
} = require("../controllers/adminController");

// Admin dashboard analytics
router.get("/analytics", protect, adminOnly, getAdminAnalytics);

// Get all registered users
router.get("/users", protect, adminOnly, getAllUsers);

// Enable or disable user account
router.patch(
    "/users/:id/status",
    protect,
    adminOnly,
    updateUserStatus
);

// Permanently delete user account
router.delete(
    "/users/:id",
    protect,
    adminOnly,
    deleteUser
);

// Get user feedback
router.get("/feedback", protect, adminOnly, getAllFeedback);

module.exports = router;
