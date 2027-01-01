
const Diagnosis = require("../models/Diagnosis");

// @desc    Save a completed diagnosis
// @route   POST /api/diagnoses
// @access  Private
const saveDiagnosis = async (req, res) => {
    try {
        const { device, problem, conversation, issue, report } = req.body;

        if (!device || !problem || !issue || !report) {
            return res.status(400).json({
                success: false,
                message: "Required diagnosis information is missing."
            });
        }

        const validDevices = ["laptop", "smartphone", "network"];

        if (!validDevices.includes(device)) {
            return res.status(400).json({
                success: false,
                message: "Invalid device type."
            });
        }

        const diagnosis = await Diagnosis.create({
            user: req.user._id,
            device,
            problem,
            conversation: conversation || [],
            issue,
            report
        });

        return res.status(201).json({
            success: true,
            message: "Diagnosis saved successfully.",
            diagnosis
        });

    } catch (error) {
        console.error("Save Diagnosis Error:", error.message);

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid diagnosis information."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to save diagnosis."
        });
    }
};


// @desc    Get logged-in user's diagnosis history
// @route   GET /api/diagnoses
// @access  Private
const getMyDiagnoses = async (req, res) => {
    try {
        const diagnoses = await Diagnosis.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: diagnoses.length,
            diagnoses
        });

    } catch (error) {
        console.error("Get Diagnosis History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve diagnosis history."
        });
    }
};


// @desc    Delete a diagnosis from history
// @route   DELETE /api/diagnoses/:id
// @access  Private
const deleteDiagnosis = async (req, res) => {
    try {
        const diagnosis = await Diagnosis.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!diagnosis) {
            return res.status(404).json({
                success: false,
                message: "Diagnosis not found."
            });
        }

        await diagnosis.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Diagnosis deleted successfully."
        });

    } catch (error) {
        console.error("Delete Diagnosis Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid diagnosis ID."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to delete diagnosis."
        });
    }
};


// @desc    Submit feedback for a diagnosis
// @route   PATCH /api/diagnoses/:id/feedback
// @access  Private
const submitDiagnosisFeedback = async (req, res) => {
    try {
        const { rating, wasHelpful, comment } = req.body;

        if (
            comment !== undefined &&
            (
                typeof comment !== "string" ||
                comment.length > 500
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Comment must be a string with a maximum of 500 characters."
            });
        }

        // Validate rating
        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5."
            });
        }

        // Validate helpfulness
        if (typeof wasHelpful !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Please specify whether the diagnosis was helpful."
            });
        }

        // Find diagnosis belonging to logged-in user
        const diagnosis = await Diagnosis.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!diagnosis) {
            return res.status(404).json({
                success: false,
                message: "Diagnosis not found."
            });
        }

        // Prevent duplicate feedback
        if (diagnosis.feedback?.submittedAt) {
            return res.status(400).json({
                success: false,
                message: "Feedback has already been submitted."
            });
        }

        diagnosis.feedback = {
            rating,
            wasHelpful,
            comment: comment?.trim() || "",
            submittedAt: new Date()
        };

        await diagnosis.save();

        return res.status(200).json({
            success: true,
            message: "Feedback submitted successfully.",
            feedback: diagnosis.feedback
        });

    } catch (error) {
        console.error("Submit Feedback Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid diagnosis ID."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to submit feedback."
        });
    }
};


module.exports = {
    saveDiagnosis,
    getMyDiagnoses,
    deleteDiagnosis,
    submitDiagnosisFeedback
};