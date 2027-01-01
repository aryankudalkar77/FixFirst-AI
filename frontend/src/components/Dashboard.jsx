
import { useState, useEffect } from "react";
import {
    getMyDiagnoses,
    deleteDiagnosis
} from "../services/diagnosisService";
import "./Dashboard.css";

function Dashboard({
    user,
    onLogout,
    onStartDiagnosis,
    onViewDiagnosis,
    onOpenAdmin,
}) {
    const [diagnoses, setDiagnoses] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [historyError, setHistoryError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        const fetchDiagnoses = async () => {
            try {
                setLoadingHistory(true);
                setHistoryError("");

                const response = await getMyDiagnoses();
                setDiagnoses(response.diagnoses || []);

            } catch (error) {
                console.error("History Fetch Error:", error);
                setHistoryError(
                    error.message || "Unable to load diagnosis history."
                );
            } finally {
                setLoadingHistory(false);
            }
        };

        fetchDiagnoses();
    }, []);

    const handleDeleteDiagnosis = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this diagnosis? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);

            await deleteDiagnosis(id);

            setDiagnoses((previousDiagnoses) =>
                previousDiagnoses.filter(
                    (diagnosis) => diagnosis._id !== id
                )
            );

        } catch (error) {
            console.error("Delete Diagnosis Error:", error);
            alert(error.message || "Unable to delete diagnosis.");
        } finally {
            setDeletingId(null);
        }
    };

    const deviceNames = {
        laptop: "Laptop / Desktop",
        smartphone: "Smartphone",
        network: "Wi-Fi / Network"
    };

    return (
        <section className="dashboard">

            <div className="dashboard-header">
                <div>
                    <h1>Welcome, {user.name}!</h1>
                    <p>
                        Ready to diagnose and solve your technical problems?
                    </p>
                </div>

                <div className="dashboard-header-actions">
                    {user.role === "admin" && (
                        <button onClick={onOpenAdmin}>
                            Admin Dashboard
                        </button>
                    )}

                    <button onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </div>

            <div className="dashboard-account">
                <h3>Your Account</h3>
                <p>{user.email}</p>
                <span>
                    {user.role === "admin"
                        ? "Administrator Account"
                        : user.accountType === "business"
                            ? "Business Account"
                            : "Individual Account"}
                </span>
            </div>

            <div className="dashboard-section">
                <h2>What would you like to do?</h2>

                <div className="dashboard-card">
                    <h3>Start New Diagnosis</h3>
                    <p>
                        Identify technical problems and discover
                        possible solutions with FixFirst AI.
                    </p>

                    <button onClick={onStartDiagnosis}>
                        Start Diagnosis
                    </button>
                </div>
            </div>

            {/* Diagnosis History */}
            <div className="dashboard-section">
                <h2>Recent Diagnoses</h2>

                {loadingHistory ? (
                    <p>Loading your diagnosis history...</p>
                ) : historyError ? (
                    <p>{historyError}</p>
                ) : diagnoses.length === 0 ? (
                    <p>
                        You haven't completed any diagnoses yet.
                        Start your first diagnosis to see it here.
                    </p>
                ) : (
                    <div className="diagnosis-history">

                        {diagnoses.map((diagnosis) => (
                            <div
                                className="history-card"
                                key={diagnosis._id}
                            >
                                <div className="history-card-info">

                                    <h3>
                                        {(diagnosis.issue || "Unknown Issue")
                                            .replaceAll("_", " ")}
                                    </h3>

                                    <p>
                                        <strong>Device:</strong>{" "}
                                        {deviceNames[diagnosis.device] ||
                                            diagnosis.device}
                                    </p>

                                    <p>
                                        <strong>Severity:</strong>{" "}
                                        {diagnosis.report?.severity ||
                                            "Not specified"}
                                    </p>

                                    <p>
                                        <strong>Date:</strong>{" "}
                                        {new Date(
                                            diagnosis.createdAt
                                        ).toLocaleDateString()}
                                    </p>

                                </div>

                                <div className="history-card-actions">
                                    <button
                                        onClick={() =>
                                            onViewDiagnosis(diagnosis)
                                        }
                                    >
                                        View Report →
                                    </button>

                                    <button
                                        onClick={() =>
                                            handleDeleteDiagnosis(diagnosis._id)
                                        }
                                        disabled={deletingId === diagnosis._id}
                                    >
                                        {deletingId === diagnosis._id
                                            ? "Deleting..."
                                            : "Delete"}
                                    </button>
                                </div>
                            </div>
                        ))}

                    </div>
                )}
            </div>

        </section>
    );
}

export default Dashboard;
