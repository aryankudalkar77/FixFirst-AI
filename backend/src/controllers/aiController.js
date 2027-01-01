
const getGeminiClient = require("../config/gemini");

const MAX_QUESTIONS = 8;

const allowedIssues = {
    laptop: [
        "slow_performance",
        "overheating",
        "startup_problem"
    ],
    smartphone: [
        "battery_drain",
        "charging_problem",
        "connectivity_problem"
    ],
    network: [
        "slow_internet",
        "connection_drops"
    ]
};

const MODEL = "gemini-3.5-flash-lite";

// Shared input validation
const validateDiagnosisInput = (body) => {
    const { device, problem, conversation = [] } = body;

    if (
        !device ||
        !problem ||
        typeof problem !== "string" ||
        problem.trim().length < 10
    ) {
        return "Please provide a valid device and problem description.";
    }

    if (!allowedIssues[device]) {
        return "Invalid device selection.";
    }

    if (
        !Array.isArray(conversation) ||
        conversation.length > MAX_QUESTIONS ||
        conversation.some(
            (item) =>
                !item ||
                typeof item.question !== "string" ||
                !item.question.trim() ||
                typeof item.answer !== "string" ||
                !item.answer.trim()
        )
    ) {
        return "Invalid diagnostic conversation.";
    }

    return null;
};

// Shared Gemini JSON response parser
const generateJSON = async (ai, prompt) => {
    const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
            responseMimeType: "application/json"
        }
    });

    try {
        return JSON.parse(response.text);
    } catch {
        const error = new Error("Gemini returned invalid JSON.");
        error.name = "GeminiResponseError";
        throw error;
    }
};

// Shared AI error handling
const handleAIError = (res, error, label) => {
    const errorStatus = Number(error.status || error.code);

    console.error(`${label}:`, {
        name: error.name,
        message: error.message,
        status: error.status || error.code || "unknown"
    });

    let statusCode = 500;
    let userMessage = "Unable to process your request right now. Please try again.";

    if (
        errorStatus === 429 ||
        errorStatus === 503 ||
        errorStatus >= 500
    ) {
        statusCode = 503;
        userMessage = "The AI service is temporarily busy. Please try again shortly.";

    } else if (
        error instanceof SyntaxError ||
        error.name === "GeminiResponseError" ||
        typeof error.message === "string" &&
        error.message.startsWith("Invalid ")
    ) {
        statusCode = 502;
        userMessage = "The AI returned an unexpected response. Please try again.";

    } else if (errorStatus >= 400) {
        statusCode = 502;
        userMessage = "The AI service could not process your request. Please try again.";
    }

    return res.status(statusCode).json({
        success: false,
        message: userMessage
    });
};

// Validate AI-selected issue
const validateIssue = (device, issue) => {
    if (!allowedIssues[device].includes(issue)) {
        throw new Error("Invalid issue returned by Gemini.");
    }
};

// Validate follow-up question
const validateQuestion = (question) => {
    if (
        !question ||
        typeof question.question !== "string" ||
        !question.question.trim() ||
        !Array.isArray(question.options) ||
        question.options.length < 2 ||
        question.options.length > 4 ||
        question.options.some(
            (option) =>
                typeof option !== "string" ||
                !option.trim()
        )
    ) {
        throw new Error("Invalid follow-up question from Gemini.");
    }
};

// Validate final diagnostic report
const validateReport = (report) => {
    if (
        !report ||

        typeof report.problemSummary !== "string" ||
        !report.problemSummary.trim() ||

        typeof report.professionalHelp !== "string" ||
        !report.professionalHelp.trim() ||

        !Array.isArray(report.possibleCauses) ||
        !Array.isArray(report.diagnosticChecks) ||
        !Array.isArray(report.recommendations) ||
        !Array.isArray(report.safetyWarnings) ||

        !["Low", "Medium", "High"].includes(report.severity) ||

        typeof report.confidence !== "number" ||
        !Number.isFinite(report.confidence) ||
        report.confidence < 0 ||
        report.confidence > 100 ||

        report.possibleCauses.some(
            (cause) =>
                !cause ||
                typeof cause.cause !== "string" ||
                !cause.cause.trim() ||
                typeof cause.evidence !== "string" ||
                !cause.evidence.trim()
        ) ||

        [
            ...report.diagnosticChecks,
            ...report.recommendations,
            ...report.safetyWarnings
        ].some(
            (item) =>
                typeof item !== "string" ||
                !item.trim()
        )
    ) {
        throw new Error("Invalid diagnostic report from Gemini.");
    }
};

// Existing API connection test
const testGemini = async (req, res) => {
    try {
        const ai = await getGeminiClient();

        const response = await ai.models.generateContent({
            model: MODEL,
            contents:
                "Explain what a technical diagnostic assistant does in 2 simple sentences."
        });

        return res.status(200).json({
            success: true,
            message: "Gemini API connected successfully!",
            reply: response.text
        });

    } catch (error) {
        return handleAIError(res, error, "Gemini API Error");
    }
};

// STEP 1: Analyze the problem and decide whether another question is needed
const chatDiagnosis = async (req, res) => {
    try {
        const body =
            req.body && typeof req.body === "object" && !Array.isArray(req.body)
                ? req.body
                : {};

        const { device, problem, conversation = [] } = body;

        const validationError = validateDiagnosisInput(body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const ai = await getGeminiClient();

        const conversationHistory = conversation.length
            ? conversation.map((item, index) => `
Question ${index + 1}: ${item.question}
User's answer: ${item.answer}
`).join("\n")
            : "No follow-up questions have been asked yet.";

        const prompt = `
You are FixFirst AI, an expert technical troubleshooting assistant.

Your task is ONLY to analyze the user's technical problem and
decide whether more information is needed before generating
a diagnostic report.

Do not generate the final diagnostic report in this step.

Use simple English. Be accurate, practical, and safety-conscious.

DEVICE: ${device}

INITIAL PROBLEM:
${problem}

PREVIOUS CONVERSATION:
${conversationHistory}

ALLOWED ISSUE CATEGORIES:
${allowedIssues[device].join(", ")}

==================================================
PART 1: DIAGNOSTIC REASONING
==================================================

1. Select exactly one issue from the allowed categories.
2. Analyze the original problem and every previous answer.
3. Identify known symptoms and remaining uncertainty.
4. Consider multiple possible technical causes.
5. Decide whether another question would meaningfully
   improve the final diagnostic report.
6. Never assume a hardware component is faulty without evidence.
7. Never invent symptoms, test results, or user answers.

==================================================
PART 2: ADAPTIVE QUESTIONS
==================================================

Normally aim for 3 to 5 answered questions when investigation
is necessary.

However:
- Do not ask unnecessary questions.
- Do not repeat questions already answered.
- Ask only ONE question per response.
- Choose the most useful next diagnostic question.
- Questions must distinguish between possible causes.
- Use the original problem and previous answers to decide
  what information is still missing.

You may finish earlier when sufficient evidence is available.

If the maximum question count is reached, you MUST finish
the questioning and prepare for report generation.

CURRENT ANSWERED QUESTIONS: ${conversation.length}
MAXIMUM QUESTIONS: ${MAX_QUESTIONS}

==================================================
PART 3: RESPONSE FORMAT
==================================================

If more information is needed, return:

{
    "status": "ask_question",
    "issue": "one_allowed_issue",
    "question": {
        "question": "One specific diagnostic question",
        "options": [
            "Relevant option 1",
            "Relevant option 2",
            "Relevant option 3"
        ]
    }
}

Question requirements:
- Ask one clear question only.
- Provide 3 or 4 meaningful answer options.
- Options must be understandable to ordinary users.
- Avoid overlapping or confusing options.
- Include "Not sure" when useful.
- Never repeat a previous question.

If enough information is available, return:

{
    "status": "ready_for_report",
    "issue": "one_allowed_issue"
}

IMPORTANT:
- Do not generate a report.
- Do not return "completed".
- Return only one of the two response formats.
- Return valid JSON only.
- Do not include Markdown or additional text.
`;

        const result = await generateJSON(ai, prompt);

        validateIssue(device, result?.issue);

        if (result.status === "ask_question") {
            if (conversation.length >= MAX_QUESTIONS) {
                throw new Error("Invalid follow-up question from Gemini.");
            }

            validateQuestion(result.question);

        } else if (result.status !== "ready_for_report") {
            throw new Error("Invalid diagnostic response status.");
        }

        return res.status(200).json({
            success: true,
            result
        });

    } catch (error) {
        return handleAIError(res, error, "AI Diagnosis Error");
    }
};

// STEP 2: Generate the final diagnostic report
const generateDiagnosisReport = async (req, res) => {
    try {
        const body =
            req.body && typeof req.body === "object" && !Array.isArray(req.body)
                ? req.body
                : {};

        const { device, problem, conversation = [], issue } = body;

        const validationError = validateDiagnosisInput(body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        if (!issue || !allowedIssues[device].includes(issue)) {
            return res.status(400).json({
                success: false,
                message: "Invalid diagnostic issue."
            });
        }

        const ai = await getGeminiClient();

        const conversationHistory = conversation.length
            ? conversation.map((item, index) => `
Question ${index + 1}: ${item.question}
User's answer: ${item.answer}
`).join("\n")
            : "No follow-up questions were required.";

        const prompt = `
You are FixFirst AI, an expert technical troubleshooting assistant.

Generate a detailed, practical, evidence-based diagnostic report
using the information provided below.

Use simple English. Be accurate, practical, and safety-conscious.

DEVICE: ${device}

INITIAL PROBLEM:
${problem}

SELECTED ISSUE:
${issue}

PREVIOUS CONVERSATION:
${conversationHistory}

==================================================
REPORT FORMAT
==================================================

Return this JSON structure:

{
    "status": "completed",
    "issue": "${issue}",
    "report": {
        "problemSummary": "Detailed but concise explanation of the reported problem.",
        "possibleCauses": [
            {
                "cause": "Possible technical cause",
                "evidence": "Specific evidence from the user's description or answers."
            }
        ],
        "diagnosticChecks": [
            "A practical diagnostic check with an explanation of what to observe."
        ],
        "recommendations": [
            "1. First troubleshooting step, including expected result."
        ],
        "severity": "Low",
        "confidence": 65,
        "safetyWarnings": [],
        "professionalHelp": "Explain when and why professional assistance is necessary."
    }
}

==================================================
REPORT QUALITY REQUIREMENTS
==================================================

PROBLEM SUMMARY:
- Explain the problem in your own words.
- Include relevant symptoms reported by the user.
- Do not introduce symptoms that were never reported.

POSSIBLE CAUSES:
- Provide 2 to 4 relevant possible causes when evidence supports them.
- Explain the technical reason behind each cause.
- Connect each cause to specific user-provided evidence.
- Distinguish strongly supported possibilities from less certain ones.
- Do not present possibilities as confirmed faults.
- Never invent evidence.

DIAGNOSTIC CHECKS:
- Provide 3 to 5 useful checks when appropriate.
- Give clear instructions an ordinary user can follow.
- Explain what the user should observe.
- Explain what different results might indicate.
- Start with simple, non-invasive checks.
- Never recommend dangerous hardware testing.

RECOMMENDATIONS:
- Provide 4 to 6 meaningful steps when appropriate.
- Number every recommendation.
- Arrange solutions from easiest and safest to more advanced.
- Explain why each action may help.
- Explain what result the user should expect.
- Include an alternative action if a step does not help.
- Avoid generic advice unrelated to the reported problem.
- Never guarantee a recommendation will fix the issue.

SEVERITY:
Use only:

Low:
Minor inconvenience without immediate safety concerns.

Medium:
Significant performance or functionality problem that
requires troubleshooting.

High:
Severe disruption, possible data loss, or potential safety risk.

Consider the actual evidence and consequences.

CONFIDENCE:
- Return a number between 0 and 100.
- Base confidence on the amount and quality of evidence.
- Do not use high confidence when important information is missing.
- Confidence represents support for suspected causes,
  not a guarantee of correctness.

SAFETY WARNINGS:
- Include relevant precautions.
- Return an empty array if no special warning is necessary.
- Smoke, burning smell, swollen batteries, liquid-related
  electrical hazards, and dangerous overheating require
  immediate safety guidance.
- Tell users to stop using equipment and disconnect it
  when safe to do so.
- Never recommend opening power supplies, handling exposed
  electrical components, or puncturing batteries.

PROFESSIONAL HELP:
- Explain when self-troubleshooting should stop.
- Identify the type of issue that requires a technician.
- Explain why professional inspection may be necessary.
- For dangerous conditions, recommend immediate professional help.

FINAL RULES:
1. Be specific to the user's actual problem.
2. Never invent symptoms or test results.
3. Never claim a repair succeeded without user confirmation.
4. Do not recommend unnecessary purchases.
5. Do not repeat troubleshooting steps.
6. Prioritize data safety and physical safety.
7. Be honest about uncertainty.
8. Use simple, understandable English.
9. Return only valid JSON.
10. Do not include Markdown or additional text.
`;

        const result = await generateJSON(ai, prompt);

        if (result?.status !== "completed") {
            throw new Error("Invalid diagnostic report status.");
        }

        validateIssue(device, result.issue);

        if (result.issue !== issue) {
            throw new Error("Invalid issue returned by Gemini.");
        }

        validateReport(result.report);

        return res.status(200).json({
            success: true,
            result
        });

    } catch (error) {
        return handleAIError(res, error, "AI Report Generation Error");
    }
};

module.exports = {
    testGemini,
    chatDiagnosis,
    generateDiagnosisReport
};
