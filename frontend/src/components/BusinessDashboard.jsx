
import { useState, useEffect } from "react";
import { getMyDiagnoses } from "../services/diagnosisService";
import "./BusinessDashboard.css";

function BusinessDashboard({
    user,
    onLogout,
    onStartDiagnosis,
    onViewDiagnosis
}) {
    const [diagnoses, setDiagnoses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDiagnoses = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getMyDiagnoses();
                setDiagnoses(response.diagnoses || []);

            } catch (err) {
                console.error("Business Dashboard Error:", err);
                setError(
                    err.message || "Unable to load business data."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDiagnoses();
    }, []);

    const totalDiagnoses = diagnoses.length;

    const deviceCounts = diagnoses.reduce((counts, diagnosis) => {
        const device = diagnosis.device || "unknown";
        counts[device] = (counts[device] || 0) + 1;
        return counts;
    }, {});

    const mostUsedDevice = Object.entries(deviceCounts)
        .sort((a, b) => b[1] - a[1])[0];

    const issueCounts = diagnoses.reduce((counts, diagnosis) => {
        const issue = diagnosis.issue || "Unknown Issue";
        counts[issue] = (counts[issue] || 0) + 1;
        return counts;
    }, {});

    const mostCommonIssue = Object.entries(issueCounts)
        .sort((a, b) => b[1] - a[1])[0];

    const deviceNames = {
        laptop: "Laptop / Desktop",
        smartphone: "Smartphone",
        network: "Wi-Fi / Network",
        unknown: "Unknown Device"
    };

    const formatIssue = (issue) =>
        issue.replaceAll("_", " ");

    return (
        <section className="business-dashboard">

            {/* Header */}
            <div className="business-header">
                <div>
                    <span className="business-label">
                        BUSINESS WORKSPACE
                    </span>

                    <h1>Business Overview</h1>

                    <p>
                        Monitor your devices and manage technical
                        diagnoses in one place.
                    </p>
                </div>

                <div className="business-header-actions">
                    <button onClick={onStartDiagnosis}>
                        + New Diagnosis
                    </button>

                    <button onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </div>

            {/* Business Account */}
            <div className="business-account-card">
                <div>
                    <h3>{user.name}</h3>
                    <p>{user.email}</p>
                </div>

                <span>Business Account</span>
            </div>

            {error && (
                <p className="business-error">{error}</p>
            )}

            {/* Overview Statistics */}
            <div className="business-section">
                <h2>Business Statistics</h2>

                {loading ? (
                    <p>Loading business statistics...</p>
                ) : (
                    <div className="business-stats-grid">

                        <div className="business-stat-card">
                            <span>Total Diagnoses</span>
                            <h2>{totalDiagnoses}</h2>
                            <p>All recorded diagnoses</p>
                        </div>

                        <div className="business-stat-card">
                            <span>Devices Diagnosed</span>
                            <h2>
                                {Object.keys(deviceCounts).length}
                            </h2>
                            <p>Different device categories</p>
                        </div>

                        <div className="business-stat-card">
                            <span>Most Used Device</span>
                            <h2 className="business-stat-text">
                                {mostUsedDevice
                                    ? deviceNames[mostUsedDevice[0]] ||
                                      mostUsedDevice[0]
                                    : "—"}
                            </h2>
                            <p>
                                {mostUsedDevice
                                    ? `${mostUsedDevice[1]} diagnoses`
                                    : "No data available"}
                            </p>
                        </div>

                        <div className="business-stat-card">
                            <span>Most Common Issue</span>
                            <h2 className="business-stat-text">
                                {mostCommonIssue
                                    ? formatIssue(mostCommonIssue[0])
                                    : "—"}
                            </h2>
                            <p>
                                {mostCommonIssue
                                    ? `${mostCommonIssue[1]} occurrences`
                                    : "No data available"}
                            </p>
                        </div>

                    </div>
                )}
            </div>

            {/* Device Breakdown */}
            <div className="business-section">
                <h2>Device Breakdown</h2>

                {loading ? (
                    <p>Loading device data...</p>
                ) : totalDiagnoses === 0 ? (
                    <p>
                        Complete your first diagnosis to see
                        device statistics here.
                    </p>
                ) : (
                    <div className="business-device-grid">
                        {Object.entries(deviceNames)
                            .filter(([device]) => device !== "unknown")
                            .map(([device, name]) => (
                                <div
                                    className="business-device-card"
                                    key={device}
                                >
                                    <h3>{name}</h3>

                                    <p>
                                        {deviceCounts[device] || 0}
                                        {" "}diagnoses
                                    </p>
                                </div>
                            ))}
                    </div>
                )}
            </div>

            {/* Recent Diagnoses */}
            <div className="business-section">
                <h2>Recent Diagnoses</h2>

                {loading ? (
                    <p>Loading diagnosis history...</p>
                ) : diagnoses.length === 0 ? (
                    <div className="business-empty-state">
                        <h3>No diagnoses yet</h3>
                        <p>
                            Start diagnosing your business devices
                            to build your technical history.
                        </p>

                        <button onClick={onStartDiagnosis}>
                            Start First Diagnosis
                        </button>
                    </div>
                ) : (
                    <div className="business-history">
                        {diagnoses.slice(0, 5).map((diagnosis) => (
                            <div
                                className="business-history-card"
                                key={diagnosis._id}
                            >
                                <div>
                                    <h3>
                                        {formatIssue(
                                            diagnosis.issue ||
                                            "Unknown Issue"
                                        )}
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

                                <button
                                    onClick={() =>
                                        onViewDiagnosis(diagnosis)
                                    }
                                >
                                    View Report →
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </section>
    );
}

export default BusinessDashboard;
