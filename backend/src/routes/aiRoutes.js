
const express = require("express");
const router = express.Router();

const {
    testGemini,
    chatDiagnosis,
    generateDiagnosisReport
} = require("../controllers/aiController");

const { aiRateLimiter } = require("../middleware/rateLimitMiddleware");

router.get("/test", aiRateLimiter, testGemini);

router.post("/conversation", aiRateLimiter, chatDiagnosis);

router.post("/generate-report", aiRateLimiter, generateDiagnosisReport);

module.exports = router;
