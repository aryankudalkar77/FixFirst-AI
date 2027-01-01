
import { useState } from "react";
import { loginUser } from "../services/authService";
import "./Auth.css";

function AdminLogin({ onAdminLoginSuccess, onBackToUserLogin }) {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setLoading(true);

        try {
            const response = await loginUser(formData);

            // Only admins can use this login page
            if (response.user.role !== "admin") {
                setMessage("Access denied. Admin account required.");
                return;
            }

            localStorage.setItem("token", response.token);
            onAdminLoginSuccess(response.user);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="auth-layout admin-auth-layout">
            <div className="auth-card">

                <div className="auth-icon">✦</div>

                <h2>Admin Login</h2>

                <p className="auth-subtitle">
                    Sign in to access the FixFirst AI administration panel.
                </p>

                <form className="auth-form" onSubmit={handleSubmit}>

                    <input
                        type="email"
                        name="email"
                        placeholder="Admin Email Address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <div className="password-field">
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowPassword((previous) => !previous)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            title={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? (
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                                    <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1.1-1.2 2.2-2.2 3.2M6.2 6.2C3.8 7.7 2.5 10 2.5 12c1 2.5 4.5 7 9.5 7 1.1 0 2.1-.2 3-.5" />
                                </svg>
                            ) : (
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>
                            )}
                        </button>
                    </div>

                    <button
                        className="auth-submit"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Login as Admin"}
                    </button>

                </form>

                {message && (
                    <p className="auth-message">{message}</p>
                )}

                <div className="auth-switch">
                    Not an admin?

                    <button type="button" onClick={onBackToUserLogin}>
                        User Login
                    </button>
                </div>

            </div>
        </section>
    );
}

export default AdminLogin;
