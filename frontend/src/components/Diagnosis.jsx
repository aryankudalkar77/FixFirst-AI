
import { useState, useEffect, useRef } from "react";
import { jsPDF } from "jspdf";
import {
    chatDiagnosis,
    generateDiagnosisReport
} from "../services/aiService";

import {
    saveDiagnosis,
    submitDiagnosisFeedback
} from "../services/diagnosisService";

import "./Diagnosis.css";

function Diagnosis({ onBack, existingDiagnosis }) {
    const isViewingHistory = Boolean(existingDiagnosis);

    const [device, setDevice] = useState(
        existingDiagnosis?.device || ""
    );

    const [problem, setProblem] = useState(
        existingDiagnosis?.problem || ""
    );

    const [problemByDevice, setProblemByDevice] = useState({
        laptop: "",
        smartphone: "",
        network: ""
    });

    const [matchedIssue, setMatchedIssue] = useState("");

    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [selectedAnswer, setSelectedAnswer] = useState("");

    const [conversation, setConversation] = useState([]);

    const [diagnosisResult, setDiagnosisResult] = useState(
        existingDiagnosis
            ? {
                status: "completed",
                issue: existingDiagnosis.issue,
                report: existingDiagnosis.report
            }
            : null
    );

    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);

    // Preserve report details if report generation fails
    const [pendingReport, setPendingReport] = useState(null);

    // Error states
    const [diagnosisError, setDiagnosisError] = useState("");
    const [saveError, setSaveError] = useState("");

    // Feedback states
    const [diagnosisId, setDiagnosisId] = useState(
        existingDiagnosis?._id || null
    );

    const [feedbackRating, setFeedbackRating] = useState(0);
    const [feedbackHelpful, setFeedbackHelpful] = useState(null);
    const [feedbackComment, setFeedbackComment] = useState("");

    const [feedbackSubmitted, setFeedbackSubmitted] = useState(
        Boolean(existingDiagnosis?.feedback?.submittedAt)
    );

    const [feedbackLoading, setFeedbackLoading] = useState(false);
    const [feedbackError, setFeedbackError] = useState("");

    // References for automatic scrolling
    const followupRef = useRef(null);
    const reportRef = useRef(null);

    // Scroll to follow-up question
    useEffect(() => {
        if (currentQuestion && followupRef.current) {
            followupRef.current.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [currentQuestion]);

    // Scroll to final report
    useEffect(() => {
        if (
            diagnosisResult?.status === "completed" &&
            !isViewingHistory &&
            reportRef.current
        ) {
            reportRef.current.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [diagnosisResult, isViewingHistory]);

    // Save completed diagnosis to MongoDB
    const saveCompletedDiagnosis = async (
        result,
        finalConversation,
        diagnosisDevice = device,
        diagnosisProblem = problem
    ) => {
        try {
            setSaveError("");

            const response = await saveDiagnosis({
                device: diagnosisDevice,
                problem: diagnosisProblem,
                conversation: finalConversation,
                issue: result.issue,
                report: result.report
            });

            setDiagnosisId(response.diagnosis?._id || null);

        } catch (error) {
            console.error("Diagnosis Save Error:", error);

            setSaveError(
                "Your diagnosis report is ready, but we couldn't save it to your history. Please try again later."
            );
        }
    };

    // Generate the final diagnostic report
    const generateAndDisplayReport = async (pending) => {
        setDiagnosisError("");
        setIsGeneratingReport(true);

        // Hide the previous question while generating the report
        setCurrentQuestion(null);
        setSelectedAnswer("");

        try {
            const response = await generateDiagnosisReport(
                pending.device,
                pending.problem,
                pending.conversation,
                pending.issue
            );

            const result = response.result;

            if (
                !result ||
                result.status !== "completed" ||
                !result.report
            ) {
                throw new Error(
                    "The AI returned an incomplete diagnostic report. Please try again."
                );
            }

            setMatchedIssue(result.issue);

            await saveCompletedDiagnosis(
                result,
                pending.conversation,
                pending.device,
                pending.problem
            );

            setDiagnosisResult(result);
            setPendingReport(null);
            setCurrentQuestion(null);
            setSelectedAnswer("");

        } catch (error) {
            console.error("Report Generation Error:", error);

            setDiagnosisError(
                error.message ||
                "Unable to generate your diagnostic report. Please try again."
            );

            setCurrentQuestion(null);

        } finally {
            setIsGeneratingReport(false);
        }
    };

    // Retry report generation without repeating the diagnosis
    const handleReportRetry = async () => {
        if (!pendingReport || isAnalyzing) return;

        setIsAnalyzing(true);

        try {
            await generateAndDisplayReport(pendingReport);
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Submit feedback
    const handleFeedbackSubmit = async (event) => {
        event.preventDefault();

        if (!diagnosisId) {
            setFeedbackError(
                "This diagnosis could not be saved, so feedback cannot be submitted."
            );
            return;
        }

        if (!feedbackRating || feedbackHelpful === null) {
            setFeedbackError(
                "Please select a star rating and tell us whether the solution was helpful."
            );
            return;
        }

        try {
            setFeedbackLoading(true);
            setFeedbackError("");

            await submitDiagnosisFeedback(diagnosisId, {
                rating: feedbackRating,
                wasHelpful: feedbackHelpful,
                comment: feedbackComment
            });

            setFeedbackSubmitted(true);

        } catch (error) {
            setFeedbackError(
                error.message || "Unable to submit feedback."
            );
        } finally {
            setFeedbackLoading(false);
        }
    };

    // Reset the current diagnosis
    const resetDiagnosis = () => {
        setMatchedIssue("");
        setCurrentQuestion(null);
        setSelectedAnswer("");
        setConversation([]);
        setDiagnosisResult(null);

        setPendingReport(null);
        setIsGeneratingReport(false);

        setDiagnosisError("");
        setSaveError("");
    };

    // Start a completely new diagnosis
    const handleNewDiagnosis = () => {
        setDevice("");
        setProblem("");

        setProblemByDevice({
            laptop: "",
            smartphone: "",
            network: ""
        });

        resetDiagnosis();

        setDiagnosisId(null);
        setFeedbackRating(0);
        setFeedbackHelpful(null);
        setFeedbackComment("");
        setFeedbackSubmitted(false);
        setFeedbackError("");
    };

    // Initial problem analysis
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isAnalyzing) return;

        resetDiagnosis();
        setIsAnalyzing(true);

        try {
            const response = await chatDiagnosis(device, problem, []);

            const result = response.result;

            setMatchedIssue(result.issue);

            if (result.status === "ask_question") {
                setCurrentQuestion(result.question);

            } else if (result.status === "ready_for_report") {
                const pending = {
                    device,
                    problem,
                    conversation: [],
                    issue: result.issue
                };

                setPendingReport(pending);

                await generateAndDisplayReport(pending);
            } else {
                throw new Error("Unexpected AI diagnosis response.");
            }

        } catch (error) {
            setDiagnosisError(
                error.message ||
                "Unable to analyze your problem. Please try again."
            );
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Submit an answer and continue the AI conversation
    const handleAnswerSubmit = async () => {
        if (!selectedAnswer || !currentQuestion || isAnalyzing) return;

        const updatedConversation = [
            ...conversation,
            {
                question: currentQuestion.question,
                answer: selectedAnswer
            }
        ];

        setDiagnosisError("");
        setIsAnalyzing(true);

        try {
            const response = await chatDiagnosis(
                device,
                problem,
                updatedConversation
            );

            const result = response.result;

            setConversation(updatedConversation);
            setMatchedIssue(result.issue);

            if (result.status === "ask_question") {
                setSelectedAnswer("");
                setCurrentQuestion(result.question);

            } else if (result.status === "ready_for_report") {
                const pending = {
                    device,
                    problem,
                    conversation: updatedConversation,
                    issue: result.issue
                };

                setPendingReport(pending);

                await generateAndDisplayReport(pending);

            } else {
                throw new Error("Unexpected AI diagnosis response.");
            }

        } catch (error) {
            setDiagnosisError(
                error.message ||
                "Unable to continue diagnosis. Please try submitting your answer again."
            );
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Change selected device
    const handleDeviceChange = (selectedDevice) => {
        setDevice(selectedDevice);
        setProblem(problemByDevice[selectedDevice]);
        resetDiagnosis();
    };

    // Update problem description
    const handleProblemChange = (value) => {
        setProblem(value);

        setProblemByDevice((previous) => ({
            ...previous,
            [device]: value
        }));

        resetDiagnosis();
    };

    const deviceNames = {
        laptop: "Laptop / Desktop",
        smartphone: "Smartphone",
        network: "Wi-Fi / Network"
    };

    const report = diagnosisResult?.report;


    // Download diagnostic report as PDF
    const handleDownloadReport = () => {
        if (!report || !diagnosisResult) return;

        const doc = new jsPDF();

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        const margin = 20;
        const contentWidth = pageWidth - margin * 2;
        let y = 20;

        // Add text with automatic page handling
        const addText = (content, fontSize = 10, options = {}) => {
            doc.setFontSize(fontSize);
            doc.setFont("helvetica", options.bold ? "bold" : "normal");

            const lines = doc.splitTextToSize(
                String(content || "Not specified"),
                contentWidth
            );

            const lineHeight = fontSize * 0.5;

            if (y + lines.length * lineHeight > pageHeight - 20) {
                doc.addPage();
                y = 20;
            }

            doc.text(lines, margin, y);
            y += lines.length * lineHeight + (options.spacing ?? 5);
        };

        // Report heading
        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.text("FixFirst AI", margin, y);
        y += 10;

        doc.setFontSize(15);
        doc.text("Diagnostic Report", margin, y);
        y += 10;

        doc.setDrawColor(100, 180, 200);
        doc.line(margin, y, pageWidth - margin, y);
        y += 10;

        // Basic information
        addText("DIAGNOSIS DETAILS", 12, { bold: true });
        addText(`Device: ${deviceNames[device] || device}`);
        addText(`Problem: ${problem}`);
        addText(
            `Identified Issue: ${(diagnosisResult.issue || "Unknown").replaceAll("_", " ")}`
        );
        addText(`Date: ${new Date().toLocaleString()}`);

        // Problem summary
        if (report.problemSummary) {
            addText("PROBLEM SUMMARY", 12, { bold: true });
            addText(report.problemSummary);
        }

        // Severity and confidence
        addText("SEVERITY", 12, { bold: true });
        addText(report.severity || "Not specified");

        addText("DIAGNOSTIC CONFIDENCE", 12, { bold: true });
        addText(
            report.confidence != null
                ? `${report.confidence}%`
                : "Not available"
        );

        // Possible causes
        addText("POSSIBLE CAUSES", 12, { bold: true });

        (report.possibleCauses || []).forEach((item, index) => {
            addText(`${index + 1}. ${item.cause || "Unknown cause"}`, 10, {
                bold: true
            });
            addText(`Evidence: ${item.evidence || "Not specified"}`);
        });

        // Diagnostic checks
        addText("DIAGNOSTIC CHECKS", 12, { bold: true });

        (report.diagnosticChecks || []).forEach((item, index) => {
            addText(`${index + 1}. ${item}`);
        });

        // Recommendations
        addText("RECOMMENDED SOLUTIONS", 12, { bold: true });

        (report.recommendations || []).forEach((item, index) => {
            addText(`${index + 1}. ${item}`);
        });

        // Safety warnings
        if ((report.safetyWarnings || []).length > 0) {
            addText("SAFETY WARNINGS", 12, { bold: true });

            report.safetyWarnings.forEach((item, index) => {
                addText(`${index + 1}. ${item}`);
            });
        }

        // Professional help
        if (report.professionalHelp) {
            addText("WHEN TO SEEK PROFESSIONAL HELP", 12, {
                bold: true
            });
            addText(report.professionalHelp);
        }

        // Disclaimer
        addText("DISCLAIMER", 12, { bold: true });
        addText(
            "This report provides possible causes based on your answers. " +
            "It does not confirm a physical hardware or software fault. " +
            "Follow safety precautions and seek professional assistance when necessary."
        );

        // Page numbers
        const totalPages = doc.internal.getNumberOfPages();

        for (let page = 1; page <= totalPages; page++) {
            doc.setPage(page);
            doc.setFontSize(8);
            doc.setFont("helvetica", "normal");

            doc.text(
                `FixFirst AI | Page ${page} of ${totalPages}`,
                pageWidth / 2,
                pageHeight - 10,
                { align: "center" }
            );
        }

        // Download PDF
        const safeDevice = device.replace(/[^a-z0-9]/gi, "_");

        doc.save(`FixFirst_AI_${safeDevice}_Report.pdf`);
    };


    return (
        <section className="diagnosis-page">

            <button
                className="back-button"
                onClick={onBack}
                disabled={isAnalyzing}
            >
                ← Back to Dashboard
            </button>

            <div className="diagnosis-heading">
                <h1>
                    {isViewingHistory
                        ? "Previous Diagnosis"
                        : "Start New Diagnosis"}
                </h1>

                <p>
                    {isViewingHistory
                        ? "Review your previously saved diagnostic report."
                        : "Tell us about your technical problem. We'll help you identify possible causes."}
                </p>
            </div>

            {/* Previous diagnosis details */}
            {isViewingHistory && (
                <div className="result-section">
                    <h3>Diagnosis Details</h3>

                    <p>
                        <strong>Device:</strong>{" "}
                        {deviceNames[device] || device}
                    </p>

                    <p>
                        <strong>Problem:</strong> {problem}
                    </p>

                    <p>
                        <strong>Date:</strong>{" "}
                        {existingDiagnosis.createdAt
                            ? new Date(existingDiagnosis.createdAt).toLocaleString()
                            : "Not available"}
                    </p>
                </div>
            )}

            {/* New Diagnosis Form */}
            {!isViewingHistory && (
                <form
                    className="diagnosis-form"
                    onSubmit={handleSubmit}
                >

                    <label>Select Your Device</label>

                    <div className="device-options">

                        <button
                            type="button"
                            className={device === "laptop" ? "device-card selected" : "device-card"}
                            onClick={() => handleDeviceChange("laptop")}
                            disabled={isAnalyzing}
                        >
                            💻
                            <span>Laptop / Desktop</span>
                        </button>

                        <button
                            type="button"
                            className={device === "smartphone" ? "device-card selected" : "device-card"}
                            onClick={() => handleDeviceChange("smartphone")}
                            disabled={isAnalyzing}
                        >
                            📱
                            <span>Smartphone</span>
                        </button>

                        <button
                            type="button"
                            className={device === "network" ? "device-card selected" : "device-card"}
                            onClick={() => handleDeviceChange("network")}
                            disabled={isAnalyzing}
                        >
                            📶
                            <span>Wi-Fi / Network</span>
                        </button>

                    </div>

                    <label htmlFor="problem">
                        Describe Your Problem
                    </label>

                    <textarea
                        id="problem"
                        placeholder={
                            device
                                ? "Example: My laptop becomes very slow after using it for 20 minutes..."
                                : "Please select a device first..."
                        }
                        value={problem}
                        onChange={(event) => handleProblemChange(event.target.value)}
                        disabled={!device || isAnalyzing}
                        required
                        minLength={10}
                        rows={5}
                    />

                    <button
                        className="diagnosis-submit"
                        type="submit"
                        disabled={!device || problem.trim().length < 10 || isAnalyzing}
                    >
                        {isGeneratingReport ? (
                            <>
                                <span className="loading-spinner"></span>
                                Generating your diagnostic report...
                            </>
                        ) : isAnalyzing ? (
                            <>
                                <span className="loading-spinner"></span>
                                Analyzing your problem...
                            </>
                        ) : (
                            "Identify Problem →"
                        )}
                    </button>

                </form>
            )}

            {/* Inline AI error message */}
            {!isViewingHistory && diagnosisError && (
                <div className="diagnosis-error" role="alert">
                    <strong>Something went wrong</strong>
                    <p>{diagnosisError}</p>

                    <span>Please check your connection and try again.</span>

                    {pendingReport && !isGeneratingReport && (
                        <button
                            type="button"
                            className="diagnosis-submit"
                            onClick={handleReportRetry}
                            disabled={isAnalyzing}
                        >
                            Try Generating Report Again →
                        </button>
                    )}
                </div>
            )}

            {/* AI Follow-up Conversation */}
            {!isViewingHistory &&
                currentQuestion &&
                !diagnosisResult &&
                !isGeneratingReport && (
                    <div
                        className="followup-section"
                        ref={followupRef}
                    >

                        <h2>Let's Understand Your Problem Better</h2>

                        <p>
                            Possible issue identified:
                            <strong>
                                {" "}
                                {matchedIssue.replaceAll("_", " ")}
                            </strong>
                        </p>

                        <p>
                            Question {conversation.length + 1}
                        </p>

                        <div className="followup-question">

                            <h3>{currentQuestion.question}</h3>

                            {currentQuestion.options.map((option) => (
                                <label
                                    className="answer-option"
                                    key={option}
                                >
                                    <input
                                        type="radio"
                                        name="current-question"
                                        value={option}
                                        checked={selectedAnswer === option}
                                        onChange={() => setSelectedAnswer(option)}
                                        disabled={isAnalyzing}
                                    />

                                    {option}
                                </label>
                            ))}

                        </div>

                        <button
                            className="diagnosis-submit"
                            type="button"
                            disabled={!selectedAnswer || isAnalyzing}
                            onClick={handleAnswerSubmit}
                        >
                            {isGeneratingReport ? (
                                <>
                                    <span className="loading-spinner"></span>
                                    Generating your diagnostic report...
                                </>
                            ) : isAnalyzing ? (
                                <>
                                    <span className="loading-spinner"></span>
                                    Analyzing your answer...
                                </>
                            ) : (
                                "Submit Answer →"
                            )}
                        </button>

                    </div>
                )}

            {/* Report generation retry/loading state */}
            {!isViewingHistory &&
                pendingReport &&
                !diagnosisResult &&
                !currentQuestion &&
                isGeneratingReport && (
                    <div className="followup-section">
                        <h2>Generating your diagnostic report...</h2>
                        <p>
                            We've collected the diagnostic information.
                            Please wait while FixFirst AI prepares your report.
                        </p>
                        <span className="loading-spinner"></span>
                    </div>
                )}

            {/* Final Diagnostic Report */}
            {diagnosisResult?.status === "completed" && report && (
                <div
                    className="diagnosis-result"
                    ref={reportRef}
                >

                    <h2>Diagnostic Report</h2>

                    {/* Inline save error */}
                    {saveError && (
                        <div className="diagnosis-error" role="alert">
                            <strong>Report saving issue</strong>
                            <p>{saveError}</p>
                        </div>
                    )}

                    <p>
                        Issue Identified:
                        <strong>
                            {" "}
                            {(diagnosisResult.issue || "Unknown issue").replaceAll("_", " ")}
                        </strong>
                    </p>

                    {report.problemSummary && (
                        <div className="result-section">
                            <h3>Problem Summary</h3>
                            <p>{report.problemSummary}</p>
                        </div>
                    )}

                    <div className="result-section">
                        <h3>Severity</h3>
                        <p>{report.severity || "Not specified"}</p>
                    </div>

                    <div className="result-section">
                        <h3>Diagnostic Confidence</h3>
                        <p>
                            {report.confidence ?? "Not available"}
                            {report.confidence != null ? "%" : ""}
                        </p>
                    </div>

                    <div className="result-section">
                        <h3>Possible Causes</h3>

                        <ul>
                            {(report.possibleCauses || []).map(
                                (item, index) => (
                                    <li key={index}>
                                        <strong>{item.cause}</strong>
                                        <p>{item.evidence}</p>
                                    </li>
                                )
                            )}
                        </ul>
                    </div>

                    <div className="result-section">
                        <h3>Diagnostic Checks</h3>

                        <ul>
                            {(report.diagnosticChecks || []).map(
                                (item, index) => (
                                    <li key={index}>{item}</li>
                                )
                            )}
                        </ul>
                    </div>

                    <div className="result-section">
                        <h3>Recommended Solutions</h3>

                        <ul>
                            {(report.recommendations || []).map(
                                (item, index) => (
                                    <li key={index}>{item}</li>
                                )
                            )}
                        </ul>
                    </div>

                    {(report.safetyWarnings || []).length > 0 && (
                        <div className="result-section">
                            <h3>Safety Warnings</h3>

                            <ul>
                                {report.safetyWarnings.map(
                                    (item, index) => (
                                        <li key={index}>{item}</li>
                                    )
                                )}
                            </ul>
                        </div>
                    )}

                    {report.professionalHelp && (
                        <div className="result-section">
                            <h3>When to Seek Professional Help</h3>
                            <p>{report.professionalHelp}</p>
                        </div>
                    )}

                    <p className="result-disclaimer">
                        This report provides possible causes based on
                        your answers. It does not confirm a physical
                        hardware or software fault. Follow safety
                        precautions and seek professional assistance
                        when necessary.
                    </p>

                    <div className="feedback-section">
                        <h3>Share Your Feedback</h3>

                        {feedbackSubmitted ? (
                            <p className="feedback-success">
                                Thank you! Your feedback has been submitted.
                            </p>
                        ) : (
                            <form onSubmit={handleFeedbackSubmit}>
                                <label>How would you rate this diagnosis?</label>

                                <div className="feedback-stars">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            className={
                                                feedbackRating >= star
                                                    ? "feedback-star selected"
                                                    : "feedback-star"
                                            }
                                            onClick={() => setFeedbackRating(star)}
                                            aria-label={`Rate ${star} out of 5`}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>

                                <label>Was this diagnosis helpful?</label>

                                <div className="feedback-helpful">
                                    <button
                                        type="button"
                                        className={feedbackHelpful === true ? "selected" : ""}
                                        onClick={() => setFeedbackHelpful(true)}
                                    >
                                        Yes
                                    </button>

                                    <button
                                        type="button"
                                        className={feedbackHelpful === false ? "selected" : ""}
                                        onClick={() => setFeedbackHelpful(false)}
                                    >
                                        No
                                    </button>
                                </div>

                                <label htmlFor="feedback-comment">
                                    Additional comments (optional)
                                </label>

                                <textarea
                                    id="feedback-comment"
                                    value={feedbackComment}
                                    onChange={(e) => setFeedbackComment(e.target.value)}
                                    placeholder="Tell us about your experience..."
                                    maxLength={500}
                                />

                                {feedbackError && (
                                    <p className="feedback-error">{feedbackError}</p>
                                )}

                                <button
                                    type="submit"
                                    className="feedback-submit"
                                    disabled={feedbackLoading || !diagnosisId}
                                >
                                    {feedbackLoading ? "Submitting..." : "Submit Feedback"}
                                </button>
                            </form>
                        )}
                    </div>

                    <div className="report-actions">

                        {/* Download PDF */}
                        <button
                            className="report-download-button"
                            type="button"
                            onClick={handleDownloadReport}
                        >
                            ↓ Download Report (PDF)
                        </button>

                        {!isViewingHistory && (
                            <>
                                {/* Start New Diagnosis */}
                                <button
                                    className="diagnosis-submit"
                                    type="button"
                                    onClick={handleNewDiagnosis}
                                >
                                    + Start New Diagnosis
                                </button>

                                {/* View Diagnosis History */}
                                <button
                                    className="report-history-button"
                                    type="button"
                                    onClick={onBack}
                                >
                                    View Diagnosis History →
                                </button>
                            </>
                        )}

                    </div>

                </div>
            )}

        </section>
    );
}

export default Diagnosis;
