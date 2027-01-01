
import { useState, useEffect } from "react";

import LandingPage from "./components/LandingPage";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import BusinessDashboard from "./components/BusinessDashboard";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import Diagnosis from "./components/Diagnosis";

import { getCurrentUser } from "./services/authService";

import "./App.css";

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState("home");
    const [showAdminLogin, setShowAdminLogin] = useState(false);
    const [authMode, setAuthMode] = useState("landing");
    const [selectedDiagnosis, setSelectedDiagnosis] = useState(null);

    const [theme, setTheme] = useState(() => {
        const savedTheme = localStorage.getItem("fixfirst-theme");

        return savedTheme === "dark" ? "dark" : "light";
    });

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("fixfirst-theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((currentTheme) =>
            currentTheme === "light" ? "dark" : "light"
        );
    };

    // Verify existing login session
    useEffect(() => {
        const verifyUser = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await getCurrentUser(token);

                setUser(response.user);

                setCurrentPage(
                    response.user.role === "admin"
                        ? "admin"
                        : "dashboard"
                );

            } catch (error) {
                console.error("Session Verification Error:", error);
                localStorage.removeItem("token");
                setUser(null);

            } finally {
                setLoading(false);
            }
        };

        verifyUser();
    }, []);

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        setUser(null);
        setCurrentPage("home");
        setShowAdminLogin(false);
        setSelectedDiagnosis(null);
    };

    // Handle successful authentication
    const handleAuthSuccess = (loggedInUser) => {
        setUser(loggedInUser);

        setCurrentPage(
            loggedInUser.role === "admin"
                ? "admin"
                : "dashboard"
        );

        setShowAdminLogin(false);
        setSelectedDiagnosis(null);
    };

    // Loading Screen
    if (loading) {
        return <div>Loading FixFirst AI...</div>;
    }

    return (
        <div className="app">

            {/* Navbar */}
            <header className="navbar">
                <div className="brand">
                    <img
                        src="/fixfirst-logo.png"
                        alt=""
                        className="brand-logo"
                    />

                    <span>
                        FixFirst<span className="brand-highlight"> AI</span>
                    </span>
                </div>

                {!user && !showAdminLogin && authMode === "landing" ? (
                    <nav className="landing-nav">
                        <a href="#features">Features</a>
                        <a href="#how-it-works">How it works</a>
                        <button onClick={() => setAuthMode("login")}>
                            Login
                        </button>
                        <button
                            className="nav-get-started"
                            onClick={() => setAuthMode("register")}
                        >
                            Get Started
                        </button>
                    </nav>
                ) : (
                    <div className="navbar-tagline">
                        Intelligent Technical Diagnosis
                    </div>
                )}

                <button
                    type="button"
                    className="theme-toggle"
                    onClick={toggleTheme}
                    aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                    title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                >
                    {theme === "light" ? "☾" : "☀"}
                </button>
            </header>

            <main className="main-content">

                {/* Authentication */}
                {!user ? (
                    showAdminLogin ? (
                        <AdminLogin
                            onAdminLoginSuccess={handleAuthSuccess}
                            onBackToUserLogin={() => {
                                setShowAdminLogin(false);
                                setAuthMode("login");
                            }}
                        />
                    ) : authMode === "landing" ? (
                        <LandingPage
                            onGetStarted={() => setAuthMode("register")}
                            onLogin={() => setAuthMode("login")}
                            onAdminLogin={() => setShowAdminLogin(true)}
                        />
                    ) : (
                        <Auth
                            key={authMode}
                            initialIsLogin={authMode === "login"}
                            onAuthSuccess={handleAuthSuccess}
                            onOpenAdminLogin={() => setShowAdminLogin(true)}
                            onBackToHome={() => setAuthMode("landing")}
                        />
                    )
                ) : currentPage === "admin" && user.role === "admin" ? (

                    /* Admin Dashboard */
                    <AdminDashboard
                        user={user}
                        onBack={() => setCurrentPage("dashboard")}
                        onLogout={handleLogout}
                    />

                ) : selectedDiagnosis ? (

                    /* Existing Diagnosis */
                    <Diagnosis
                        existingDiagnosis={selectedDiagnosis}
                        onBack={() => {
                            setSelectedDiagnosis(null);
                            setCurrentPage("dashboard");
                        }}
                    />

                ) : currentPage === "diagnosis" ? (

                    /* New Diagnosis */
                    <Diagnosis
                        onBack={() => setCurrentPage("dashboard")}
                    />

                ) : user.accountType === "business" ? (

                    /* Business Dashboard */
                    <BusinessDashboard
                        user={user}
                        onLogout={handleLogout}
                        onStartDiagnosis={() => setCurrentPage("diagnosis")}
                        onViewDiagnosis={(diagnosis) => {
                            setSelectedDiagnosis(diagnosis);
                        }}
                    />

                ) : (

                    /* Individual Dashboard */
                    <Dashboard
                        user={user}
                        onLogout={handleLogout}
                        onStartDiagnosis={() => setCurrentPage("diagnosis")}
                        onViewDiagnosis={(diagnosis) => {
                            setSelectedDiagnosis(diagnosis);
                        }}
                        onOpenAdmin={() => setCurrentPage("admin")}
                    />
                )}

            </main>

            {/* Footer */}
            <footer className="footer">
                © 2026 FixFirst AI. Diagnose First. Fix Smarter.
            </footer>

        </div>
    );
}

export default App;
