
const mongoose = require("mongoose");
const User = require("../models/User");
const Diagnosis = require("../models/Diagnosis");

// @desc    Get admin dashboard analytics
// @route   GET /api/admin/analytics
// @access  Admin only
const getAdminAnalytics = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalDiagnoses = await Diagnosis.countDocuments();

        const totalFeedback = await Diagnosis.countDocuments({
            "feedback.submittedAt": { $exists: true }
        });

        const helpfulFeedback = await Diagnosis.countDocuments({
            "feedback.submittedAt": { $exists: true },
            "feedback.wasHelpful": true
        });

        const notHelpfulFeedback = await Diagnosis.countDocuments({
            "feedback.submittedAt": { $exists: true },
            "feedback.wasHelpful": false
        });

        const ratingResult = await Diagnosis.aggregate([
            {
                $match: {
                    "feedback.submittedAt": { $exists: true }
                }
            },
            {
                $group: {
                    _id: null,
                    averageRating: { $avg: "$feedback.rating" }
                }
            }
        ]);

        const averageRating = ratingResult.length > 0
            ? Number(ratingResult[0].averageRating.toFixed(2))
            : 0;

        const recentFeedback = await Diagnosis.find({
            "feedback.submittedAt": { $exists: true }
        })
            .select("user device problem feedback")
            .populate("user", "name email")
            .sort({ "feedback.submittedAt": -1 })
            .limit(10);

        return res.status(200).json({
            success: true,
            analytics: {
                totalUsers,
                totalDiagnoses,
                totalFeedback,
                averageRating,
                helpfulFeedback,
                notHelpfulFeedback
            },
            recentFeedback
        });

    } catch (error) {
        console.error("Admin Analytics Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve admin analytics."
        });
    }
};


// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Admin only
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Get All Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve users."
        });
    }
};


// @desc    Enable or disable a user account
// @route   PATCH /api/admin/users/:id/status
// @access  Admin only
const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID."
            });
        }

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Account status must be true or false."
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (req.user._id.toString() === id) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own account status."
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin accounts cannot be disabled or enabled through this action."
            });
        }

        user.isActive = isActive;
        await user.save();

        return res.status(200).json({
            success: true,
            message: isActive
                ? "User account enabled successfully."
                : "User account disabled successfully.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                accountType: user.accountType,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {
        console.error("Update User Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update user account status."
        });
    }
};


// @desc    Delete a user account and associated diagnosis records
// @route   DELETE /api/admin/users/:id
// @access  Admin only
const deleteUser = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID."
        });
    }

    if (req.user._id.toString() === id) {
        return res.status(400).json({
            success: false,
            message: "You cannot delete your own admin account."
        });
    }

    const session = await mongoose.startSession();

    try {
        let deletedUser = null;
        let deletedDiagnoses = 0;

        await session.withTransaction(async () => {
            const user = await User.findById(id).session(session);

            if (!user) {
                const error = new Error("User not found.");
                error.statusCode = 404;
                throw error;
            }

            if (user.role === "admin") {
                const error = new Error("Admin accounts cannot be deleted through this action.");
                error.statusCode = 403;
                throw error;
            }

            // Delete all diagnosis records and their associated feedback
            const diagnosisResult = await Diagnosis.deleteMany(
                { user: user._id },
                { session }
            );

            // Delete the user account
            const userResult = await User.deleteOne(
                { _id: user._id },
                { session }
            );

            if (userResult.deletedCount !== 1) {
                throw new Error("Unable to delete user account.");
            }

            deletedUser = {
                id: user._id,
                name: user.name,
                email: user.email
            };

            deletedDiagnoses = diagnosisResult.deletedCount;
        });

        return res.status(200).json({
            success: true,
            message: "User account and associated data deleted successfully.",
            deletedUser,
            deletedDiagnoses
        });

    } catch (error) {
        console.error("Delete User Error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to delete user account. Please try again."
        });

    } finally {
        await session.endSession();
    }
};


// @desc    Get all user feedback with pagination
// @route   GET /api/admin/feedback
// @access  Admin only
const getAllFeedback = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));

        const skip = (page - 1) * limit;

        const feedbackQuery = {
            "feedback.submittedAt": { $exists: true, $ne: null }
        };

        const totalFeedback = await Diagnosis.countDocuments(feedbackQuery);

        const feedback = await Diagnosis.find(feedbackQuery)
            .select("user device problem feedback")
            .populate("user", "name email")
            .sort({ "feedback.submittedAt": -1 })
            .skip(skip)
            .limit(limit);

        return res.status(200).json({
            success: true,
            feedback,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalFeedback / limit),
                totalFeedback,
                limit
            }
        });

    } catch (error) {
        console.error("Get All Feedback Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve feedback."
        });
    }
};


module.exports = {
    getAdminAnalytics,
    getAllUsers,
    getAllFeedback,
    updateUserStatus,
    deleteUser
};
