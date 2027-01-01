
import { useState, useEffect, useCallback } from "react";

import {
    getAdminAnalytics,
    getAllUsers,
    getAllFeedback,
    updateUserStatus,
    deleteUser
} from "../services/adminService";

import "./AdminDashboard.css";

function AdminDashboard({ user, onBack }) {
    const [analytics, setAnalytics] = useState(null);
    const [recentFeedback, setRecentFeedback] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [usersError, setUsersError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [accountTypeFilter, setAccountTypeFilter] = useState("all");
    const [roleFilter, setRoleFilter] = useState("all");

    const [activeSection, setActiveSection] = useState("overview");

    const [allFeedback, setAllFeedback] = useState([]);
    const [loadingFeedback, setLoadingFeedback] = useState(false);
    const [feedbackError, setFeedbackError] = useState("");
    const [feedbackPage, setFeedbackPage] = useState(1);
    const [feedbackPagination, setFeedbackPagination] = useState(null);

    // User account action states
    const [actionUserId, setActionUserId] = useState(null);
    const [actionError, setActionError] = useState("");
    const [actionMessage, setActionMessage] = useState("");

    // Automatically hide success messages after 4 seconds
    useEffect(() => {
        if (!actionMessage) return;

        const timer = setTimeout(() => {
            setActionMessage("");
        }, 4000);

        return () => clearTimeout(timer);
    }, [actionMessage]);

    // Fetch analytics and users
    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getAdminAnalytics();

                setAnalytics(response.analytics);
                setRecentFeedback(response.recentFeedback || []);

            } catch (error) {
                console.error("Admin Analytics Error:", error);
                setError(error.message || "Unable to load admin analytics.");
            } finally {
                setLoading(false);
            }
        };

        const fetchUsers = async () => {
            try {
                setLoadingUsers(true);
                setUsersError("");

                const response = await getAllUsers();

                setUsers(response.users || []);

            } catch (error) {
                console.error("Admin Users Error:", error);
                setUsersError(error.message || "Unable to load users.");
            } finally {
                setLoadingUsers(false);
            }
        };

        fetchAnalytics();
        fetchUsers();
    }, []);

    // Fetch all feedback with pagination
    const fetchFeedback = useCallback(async (page = 1) => {
        try {
            setLoadingFeedback(true);
            setFeedbackError("");

            const response = await getAllFeedback(page, 10);

            setAllFeedback(response.feedback || []);
            setFeedbackPagination(response.pagination);
            setFeedbackPage(page);

        } catch (error) {
            console.error("Admin Feedback Error:", error);
            setFeedbackError(
                error.message || "Unable to load feedback."
            );
        } finally {
            setLoadingFeedback(false);
        }
    }, []);

    // Handle admin section navigation
    const handleSectionChange = (section) => {
        setActiveSection(section);

        if (section === "feedback") {
            fetchFeedback(feedbackPage);
        }
    };

    // Enable or Disable User Account
    const handleToggleUserStatus = async (item) => {
        try {
            setActionUserId(item._id);
            setActionError("");
            setActionMessage("");

            const newStatus = !item.isActive;

            const response = await updateUserStatus(
                item._id,
                newStatus
            );

            setUsers((previousUsers) =>
                previousUsers.map((userItem) =>
                    userItem._id === item._id
                        ? {
                            ...userItem,
                            isActive: response.user.isActive
                        }
                        : userItem
                )
            );

            setActionMessage(response.message);

        } catch (error) {
            console.error("Update User Status Error:", error);
            setActionError(error.message);
        } finally {
            setActionUserId(null);
        }
    };

    // Delete User Account
    const handleDeleteUser = async (item) => {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete ${item.name}'s account? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setActionUserId(item._id);
            setActionError("");
            setActionMessage("");

            const response = await deleteUser(item._id);

            setUsers((previousUsers) =>
                previousUsers.filter(
                    (userItem) => userItem._id !== item._id
                )
            );

            setActionMessage(response.message);

        } catch (error) {
            console.error("Delete User Error:", error);
            setActionError(error.message);
        } finally {
            setActionUserId(null);
        }
    };

    // Filter users
    const filteredUsers = users.filter((item) => {
        const search = searchTerm.toLowerCase().trim();

        const matchesSearch =
            item.name?.toLowerCase().includes(search) ||
            item.email?.toLowerCase().includes(search);

        const matchesAccountType =
            accountTypeFilter === "all" ||
            item.accountType === accountTypeFilter;

        const matchesRole =
            roleFilter === "all" ||
            item.role === roleFilter;

        return matchesSearch && matchesAccountType && matchesRole;
    });

    const currentUserId = String(user.id || user._id);

    return (
        <section className="admin-dashboard">

            {/* Sidebar */}
            <aside className="admin-sidebar">

                <p className="admin-menu-label">ADMIN MENU</p>

                <nav className="admin-sidebar-nav">

                    <button
                        className={activeSection === "overview" ? "active" : ""}
                        onClick={() => handleSectionChange("overview")}
                    >
                        <span>▦</span>
                        Overview
                    </button>

                    <button
                        className={activeSection === "users" ? "active" : ""}
                        onClick={() => handleSectionChange("users")}
                    >
                        <span>♙</span>
                        Users
                    </button>

                    <button
                        className={activeSection === "feedback" ? "active" : ""}
                        onClick={() => handleSectionChange("feedback")}
                    >
                        <span>▤</span>
                        Feedback
                    </button>

                </nav>

                <div className="admin-sidebar-footer">
                    <button onClick={onBack}>
                        ← Back to Dashboard
                    </button>
                </div>

            </aside>

            {/* Main Content */}
            <div className="admin-main">

                {/* Top Header */}
                <header className="admin-topbar">

                    <div>
                        <h1>
                            {activeSection === "overview" && "Overview"}
                            {activeSection === "users" && "User Management"}
                            {activeSection === "feedback" && "Feedback Management"}
                        </h1>

                        <p>Welcome back, {user.name}!</p>
                    </div>

                    <div className="admin-profile">

                        <div className="admin-avatar">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user.name}</strong>
                            <span>Administrator</span>
                        </div>

                    </div>

                </header>

                {/* Overview Section */}
                {activeSection === "overview" && (
                    <div className="admin-content">

                        {loading ? (
                            <p>Loading admin analytics...</p>
                        ) : error ? (
                            <p>{error}</p>
                        ) : analytics && (
                            <>
                                <div className="admin-section-heading">
                                    <h2>Dashboard Overview</h2>
                                    <p>Here's what's happening with FixFirst AI.</p>
                                </div>

                                {/* Analytics Cards */}
                                <div className="admin-stats">

                                    <div className="admin-stat-card">
                                        <span className="stat-icon">♙</span>
                                        <h3>Total Users</h3>
                                        <p>{analytics.totalUsers}</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span className="stat-icon">⚙</span>
                                        <h3>Total Diagnoses</h3>
                                        <p>{analytics.totalDiagnoses}</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span className="stat-icon">✉</span>
                                        <h3>Total Feedback</h3>
                                        <p>{analytics.totalFeedback}</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span className="stat-icon">★</span>
                                        <h3>Average Rating</h3>
                                        <p>{analytics.averageRating} / 5</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span className="stat-icon">✓</span>
                                        <h3>Helpful Feedback</h3>
                                        <p>{analytics.helpfulFeedback}</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span className="stat-icon">!</span>
                                        <h3>Not Helpful</h3>
                                        <p>{analytics.notHelpfulFeedback}</p>
                                    </div>

                                </div>

                                {/* Recent Feedback */}
                                <div className="admin-panel">

                                    <div className="admin-panel-header">
                                        <div>
                                            <h2>Recent User Feedback</h2>
                                            <p>Latest feedback submitted by users.</p>
                                        </div>

                                        <button
                                            className="admin-view-all"
                                            onClick={() => handleSectionChange("feedback")}
                                        >
                                            View All →
                                        </button>
                                    </div>

                                    {recentFeedback.length === 0 ? (
                                        <p>No feedback submitted yet.</p>
                                    ) : (
                                        <div className="admin-feedback-list">

                                            {recentFeedback.map((item) => (
                                                <div
                                                    className="admin-feedback-card"
                                                    key={item._id}
                                                >
                                                    <h3>
                                                        {item.user?.name || "Unknown User"}
                                                    </h3>

                                                    <p>
                                                        <strong>Email:</strong>{" "}
                                                        {item.user?.email || "Not available"}
                                                    </p>

                                                    <p>
                                                        <strong>Device:</strong> {item.device}
                                                    </p>

                                                    <p>
                                                        <strong>Problem:</strong> {item.problem}
                                                    </p>

                                                    <p>
                                                        <strong>Rating:</strong>{" "}
                                                        {"⭐".repeat(item.feedback?.rating || 0)}
                                                    </p>

                                                    <p>
                                                        <strong>Helpful:</strong>{" "}
                                                        {item.feedback?.wasHelpful ? "Yes" : "No"}
                                                    </p>

                                                    <p>
                                                        <strong>Comment:</strong>{" "}
                                                        {item.feedback?.comment || "No comment provided"}
                                                    </p>

                                                    <p>
                                                        <strong>Submitted:</strong>{" "}
                                                        {item.feedback?.submittedAt
                                                            ? new Date(item.feedback.submittedAt).toLocaleString()
                                                            : "Not available"}
                                                    </p>
                                                </div>
                                            ))}

                                        </div>
                                    )}

                                </div>
                            </>
                        )}

                    </div>
                )}

                {/* Users Section */}
                {activeSection === "users" && (
                    <div className="admin-content">

                        <div className="admin-section-heading">
                            <h2>User Management</h2>
                            <p>Manage and monitor registered users.</p>
                        </div>

                        {/* Search and Filters */}
                        <div className="admin-user-filters">

                            <div className="admin-search-wrapper">
                                <span className="admin-search-icon">⌕</span>

                                <input
                                    type="text"
                                    className="admin-user-search"
                                    placeholder="Search users by name or email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <select
                                className="admin-filter-select"
                                value={accountTypeFilter}
                                onChange={(e) => setAccountTypeFilter(e.target.value)}
                            >
                                <option value="all">All Account Types</option>
                                <option value="individual">Individual</option>
                                <option value="business">Business</option>
                            </select>

                            <select
                                className="admin-filter-select"
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                            >
                                <option value="all">All Roles</option>
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>

                        </div>

                        {/* Account Action Messages */}
                        {actionError && (
                            <p className="admin-action-error">
                                {actionError}
                            </p>
                        )}

                        {actionMessage && (
                            <p className="admin-action-success">
                                {actionMessage}
                            </p>
                        )}

                        {/* Users Table */}
                        <div className="admin-panel">

                            <div className="admin-panel-header">
                                <div>
                                    <h2>Registered Users</h2>
                                    <p>{filteredUsers.length} users found</p>
                                </div>
                            </div>

                            {loadingUsers ? (
                                <p>Loading registered users...</p>
                            ) : usersError ? (
                                <p>{usersError}</p>
                            ) : users.length === 0 ? (
                                <p>No registered users found.</p>
                            ) : filteredUsers.length === 0 ? (
                                <p>No users match your search or filters.</p>
                            ) : (
                                <div className="admin-users-table-wrapper">

                                    <table className="admin-users-table">

                                        <thead>
                                            <tr>
                                                <th>USER</th>
                                                <th>EMAIL ADDRESS</th>
                                                <th>ACCOUNT TYPE</th>
                                                <th>ROLE</th>
                                                <th>JOINED DATE</th>
                                                <th>STATUS</th>
                                                <th>ACTIONS</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredUsers.map((item) => (
                                                <tr key={item._id}>

                                                    <td>
                                                        <div className="admin-user-info">
                                                            <div className="admin-user-avatar">
                                                                {item.name?.charAt(0).toUpperCase()}
                                                            </div>
                                                            <span>{item.name}</span>
                                                        </div>
                                                    </td>

                                                    <td>{item.email}</td>

                                                    <td>
                                                        <span
                                                            className={`admin-badge ${item.accountType === "business"
                                                                    ? "business"
                                                                    : "individual"
                                                                }`}
                                                        >
                                                            {item.accountType === "business"
                                                                ? "Business"
                                                                : "Individual"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={`admin-badge ${item.role === "admin"
                                                                    ? "admin-role"
                                                                    : "user-role"
                                                                }`}
                                                        >
                                                            {item.role === "admin" ? "Admin" : "User"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        {new Date(item.createdAt).toLocaleDateString()}
                                                    </td>

                                                    {/* Account Status */}
                                                    <td>
                                                        <span
                                                            className={`admin-badge ${item.isActive === false
                                                                    ? "disabled-status"
                                                                    : "active-status"
                                                                }`}
                                                        >
                                                            {item.isActive === false
                                                                ? "Disabled"
                                                                : "Active"}
                                                        </span>
                                                    </td>

                                                    {/* Account Actions */}
                                                    <td>
                                                        {item.role === "user" &&
                                                            String(item._id) !== currentUserId && (
                                                                <div className="admin-user-actions">

                                                                    <button
                                                                        className={`admin-action-btn ${item.isActive === false
                                                                                ? "enable-btn"
                                                                                : "disable-btn"
                                                                            }`}
                                                                        onClick={() =>
                                                                            handleToggleUserStatus(item)
                                                                        }
                                                                        disabled={actionUserId !== null}
                                                                    >
                                                                        {actionUserId === item._id
                                                                            ? "Please wait..."
                                                                            : item.isActive === false
                                                                                ? "Enable"
                                                                                : "Disable"}
                                                                    </button>

                                                                    <button
                                                                        className="admin-action-btn delete-btn"
                                                                        onClick={() =>
                                                                            handleDeleteUser(item)
                                                                        }
                                                                        disabled={actionUserId !== null}
                                                                    >
                                                                        {actionUserId === item._id
                                                                            ? "Please wait..."
                                                                            : "Delete"}
                                                                    </button>

                                                                </div>
                                                            )}
                                                    </td>

                                                </tr>
                                            ))}
                                        </tbody>

                                    </table>

                                </div>
                            )}

                        </div>

                    </div>
                )}

                {/* Feedback Section */}
                {activeSection === "feedback" && (
                    <div className="admin-content">

                        <div className="admin-section-heading">
                            <h2>All User Feedback</h2>
                            <p>Review feedback and understand user experiences.</p>
                        </div>

                        <div className="admin-panel">

                            {loadingFeedback ? (
                                <p>Loading feedback...</p>
                            ) : feedbackError ? (
                                <p>{feedbackError}</p>
                            ) : allFeedback.length === 0 ? (
                                <p>No feedback submitted yet.</p>
                            ) : (
                                <div className="admin-feedback-list">

                                    {allFeedback.map((item) => (
                                        <div
                                            className="admin-feedback-card"
                                            key={item._id}
                                        >
                                            <h3>
                                                {item.user?.name || "Unknown User"}
                                            </h3>

                                            <p>
                                                <strong>Email:</strong>{" "}
                                                {item.user?.email || "Not available"}
                                            </p>

                                            <p>
                                                <strong>Device:</strong> {item.device}
                                            </p>

                                            <p>
                                                <strong>Problem:</strong> {item.problem}
                                            </p>

                                            <p>
                                                <strong>Rating:</strong>{" "}
                                                {"⭐".repeat(item.feedback?.rating || 0)}
                                            </p>

                                            <p>
                                                <strong>Helpful:</strong>{" "}
                                                {item.feedback?.wasHelpful ? "Yes" : "No"}
                                            </p>

                                            <p>
                                                <strong>Comment:</strong>{" "}
                                                {item.feedback?.comment || "No comment provided"}
                                            </p>

                                            <p>
                                                <strong>Submitted:</strong>{" "}
                                                {item.feedback?.submittedAt
                                                    ? new Date(item.feedback.submittedAt).toLocaleString()
                                                    : "Not available"}
                                            </p>
                                        </div>
                                    ))}

                                </div>
                            )}

                            {/* Feedback Pagination */}
                            {feedbackPagination && feedbackPagination.totalPages > 1 && (
                                <div className="admin-pagination">

                                    <button
                                        onClick={() => fetchFeedback(feedbackPage - 1)}
                                        disabled={feedbackPage <= 1 || loadingFeedback}
                                    >
                                        ← Previous
                                    </button>

                                    <span>
                                        Page {feedbackPage} of {feedbackPagination.totalPages}
                                    </span>

                                    <button
                                        onClick={() => fetchFeedback(feedbackPage + 1)}
                                        disabled={
                                            feedbackPage >= feedbackPagination.totalPages ||
                                            loadingFeedback
                                        }
                                    >
                                        Next →
                                    </button>

                                </div>
                            )}

                        </div>

                    </div>
                )}

            </div>

        </section>
    );
}

export default AdminDashboard;
