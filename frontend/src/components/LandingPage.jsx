
import "./LandingPage.css";

function LandingPage({ onGetStarted, onLogin, onAdminLogin }) {
    return (
        <div className="landing-page">

            {/* Hero Section */}
            <section className="landing-hero">

                <div className="landing-hero-content">
                    <span className="landing-badge">
                        AI-POWERED TECHNICAL ASSISTANT
                    </span>

                    <h1>
                        Diagnose First.
                        <span> Fix Smarter.</span>
                    </h1>

                    <p>
                        Technical problems shouldn't be confusing.
                        Describe your device issue and get intelligent
                        guidance to understand possible causes and
                        discover smarter solutions.
                    </p>

                    <div className="landing-actions">
                        <button
                            className="landing-primary-btn"
                            onClick={onGetStarted}
                        >
                            Get Started
                        </button>

                        <button
                            className="landing-secondary-btn"
                            onClick={onLogin}
                        >
                            Login
                        </button>
                    </div>

                    <div className="landing-trust-text">
                        Smart diagnosis. Clear guidance. Better decisions.
                    </div>
                </div>

                {/* Product Preview */}
                <div className="landing-preview">
                    <div className="preview-header">
                        <div>
                            <span className="preview-label">
                                FIXFIRST AI
                            </span>
                            <h3>Diagnostic Assistant</h3>
                        </div>

                        <span className="preview-status">
                            Ready
                        </span>
                    </div>

                    <div className="preview-device">
                        <span>DEVICE</span>
                        <strong>Laptop</strong>
                    </div>

                    <div className="preview-problem">
                        <span>DESCRIBE YOUR PROBLEM</span>
                        <p>
                            My laptop is becoming unusually slow...
                        </p>
                    </div>

                    <div className="preview-response">
                        <div className="preview-ai-icon">✦</div>
                        <div>
                            <strong>AI Diagnosis</strong>
                            <p>
                                Let's understand what's causing the
                                performance issue.
                            </p>
                        </div>
                    </div>

                    <div className="preview-progress">
                        <span></span>
                    </div>

                    <div className="preview-footer">
                        Intelligent troubleshooting assistance
                    </div>
                </div>

            </section>

            {/* Features Section */}
            <section className="landing-features" id="features">

                <div className="landing-section-heading">
                    <span>WHY FIXFIRST AI?</span>
                    <h2>Smarter troubleshooting, made simple.</h2>
                    <p>
                        Understand technical issues with guided
                        AI-powered assistance.
                    </p>
                </div>

                <div className="landing-feature-grid">

                    <article className="landing-feature-card">
                        <div className="landing-feature-icon">⌕</div>
                        <h3>Smart Diagnosis</h3>
                        <p>
                            Describe your technical problem and let
                            AI help identify possible causes.
                        </p>
                    </article>

                    <article className="landing-feature-card">
                        <div className="landing-feature-icon">✦</div>
                        <h3>AI-Powered Guidance</h3>
                        <p>
                            Get relevant questions and guided
                            troubleshooting recommendations.
                        </p>
                    </article>

                    <article className="landing-feature-card">
                        <div className="landing-feature-icon">✓</div>
                        <h3>Clear Solutions</h3>
                        <p>
                            Understand suggested checks and possible
                            next steps before taking action.
                        </p>
                    </article>

                </div>
            </section>

            {/* How It Works */}
            <section className="landing-how" id="how-it-works">

                <div className="landing-section-heading">
                    <span>HOW IT WORKS</span>
                    <h2>Three simple steps.</h2>
                </div>

                <div className="landing-steps">

                    <div className="landing-step">
                        <span>01</span>
                        <h3>Describe</h3>
                        <p>Tell us what's happening with your device.</p>
                    </div>

                    <div className="landing-step">
                        <span>02</span>
                        <h3>Understand</h3>
                        <p>Answer guided questions to explore possible causes.</p>
                    </div>

                    <div className="landing-step">
                        <span>03</span>
                        <h3>Resolve</h3>
                        <p>Review your diagnostic report and recommendations.</p>
                    </div>

                </div>
            </section>

            {/* Final Call to Action */}
            <section className="landing-cta">
                <h2>Ready to understand your device problems?</h2>
                <p>
                    Start your smarter troubleshooting journey with FixFirst AI.
                </p>

                <button
                    className="landing-primary-btn"
                    onClick={onGetStarted}
                >
                    Get Started
                </button>
            </section>

            {/* Admin Access */}
            <div className="landing-admin-link">
                Administrator?
                <button type="button" onClick={onAdminLogin}>
                    Admin Login
                </button>
            </div>

        </div>
    );
}

export default LandingPage;
