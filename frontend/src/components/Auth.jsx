
import { useState } from "react";
import { registerUser, loginUser } from "../services/authService";
import "./Auth.css";

function Auth({
    onAuthSuccess,
    onOpenAdminLogin,
    onBackToHome,
    initialIsLogin = false
}) {
    const [isLogin, setIsLogin] = useState(initialIsLogin);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        accountType: "individual"
    });

    const [message, setMessage] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage("Please wait...");

        try {
            let response;

            if (isLogin) {
                response = await loginUser({
                    email: formData.email,
                    password: formData.password
                });
            } else {
                response = await registerUser(formData);
            }

            localStorage.setItem("token", response.token);
            onAuthSuccess(response.user);

        } catch (error) {
            setMessage(error.message);
        }
    };

    const toggleAuth = () => {
        setIsLogin(!isLogin);
        setMessage("");
    };

    return (
        <section className="auth-layout">

            {/* Left Hero Section */}
            <div className="hero-section">

                <div className="hero-badge">
                    <span className="status-dot"></span>
                    AI-POWERED DIAGNOSTICS
                </div>

                <h1>
                    Diagnose First.
                    <br />
                    <span>Fix Smarter.</span>
                </h1>

                <p className="hero-description">
                    Your intelligent technical assistant.
                    Identify problems, understand possible causes
                    and discover smarter solutions with FixFirst AI.
                </p>

                <div className="hero-features">
                    <div className="feature-item">
                        <span className="feature-icon">⌕</span>
                        <div>
                            <h3>Smart Diagnosis</h3>
                            <p>Understand technical problems intelligently.</p>
                        </div>
                    </div>

                    <div className="feature-item">
                        <span className="feature-icon">✦</span>
                        <div>
                            <h3>AI-Powered Guidance</h3>
                            <p>Get guided troubleshooting recommendations.</p>
                        </div>
                    </div>

                    <div className="feature-item">
                        <span className="feature-icon">✓</span>
                        <div>
                            <h3>Safer Solutions</h3>
                            <p>Make informed decisions before taking action.</p>
                        </div>
                    </div>
                </div>

            </div>

            {/* Right Authentication Section */}
            <div className="auth-card">

                <button
                    type="button"
                    className="auth-home-link"
                    onClick={onBackToHome}
                >
                    ← Back to Home
                </button>
                <div className="auth-icon">✦</div>

                <h2>
                    {isLogin
                        ? "Welcome Back!"
                        : "Create Your Account"}
                </h2>

                <p className="auth-subtitle">
                    {isLogin
                        ? "Login to continue with FixFirst AI."
                        : "Start your smarter troubleshooting journey."}
                </p>

                <form className="auth-form" onSubmit={handleSubmit}>

                    {!isLogin && (
                        <input
                            type="text"
                            name="name"
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    )}

                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <div className="password-field">
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Password (minimum 8 characters)"
                            value={formData.password}
                            onChange={handleChange}
                            minLength={8}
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


                    {!isLogin && (
                        <select
                            name="accountType"
                            value={formData.accountType}
                            onChange={handleChange}
                        >
                            <option value="individual">
                                Individual Account
                            </option>
                            <option value="business">
                                Business Account
                            </option>
                        </select>
                    )}

                    <button className="auth-submit" type="submit">
                        {isLogin ? "Login to Account" : "Create Account"}
                    </button>

                </form>

                {message && (
                    <p className="auth-message">{message}</p>
                )}

                <div className="auth-switch">
                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"}

                    <button type="button" onClick={toggleAuth}>
                        {isLogin ? "Register" : "Login"}
                    </button>
                </div>

                <div className="auth-switch admin-login-link">
                    Administrator?

                    <button
                        type="button"
                        onClick={onOpenAdminLogin}
                    >
                        Admin Login
                    </button>
                </div>

            </div>

        </section>
    );
}

export default Auth;
