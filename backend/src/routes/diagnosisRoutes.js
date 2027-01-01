
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
    saveDiagnosis,
    getMyDiagnoses,
    deleteDiagnosis,
    submitDiagnosisFeedback
} = require("../controllers/diagnosisController");

// Protected diagnosis routes
router.post("/", protect, saveDiagnosis);
router.get("/", protect, getMyDiagnoses);
router.delete("/:id", protect, deleteDiagnosis);
router.patch("/:id/feedback", protect, submitDiagnosisFeedback);

module.exports = router;
