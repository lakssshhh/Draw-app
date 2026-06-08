"use client";

import { useState } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// Usage:
//   signin/page.tsx  → <Authpage isSignIn={true}  />
//   signup/page.tsx  → <Authpage isSignIn={false} />
// ─────────────────────────────────────────────────────────────────────────────

export function Authpage({ isSignIn }: { isSignIn: boolean }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [name, setName]         = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  const handleSubmit = async () => {
    setError("");

    if (!email || !password || (!isSignIn && !name)) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    // ── Replace this block with your real auth logic (NextAuth, Supabase, etc.)
    await new Promise((r) => setTimeout(r, 1200));
    // ─────────────────────────────────────────────────────────────────────────

    setLoading(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=DM+Mono:wght@400;500&display=swap');

        .auth-root {
          width: 100vw;
          height: 100vh;
          background: #0d0d0f;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'DM Mono', monospace;
          position: relative;
          overflow: hidden;
        }

        /* faint dot grid — like excalidraw canvas */
        .auth-root::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px);
          background-size: 28px 28px;
          pointer-events: none;
        }

        /* background sketch doodles */
        .auth-doodles {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
        }

        /* ── Card ── */
        .auth-card {
          position: relative;
          z-index: 1;
          width: 420px;
          max-width: calc(100vw - 32px);
          background: #18181c;
          border: 1.5px solid #2e2e38;
          border-radius: 4px;
          padding: 44px 40px 40px;
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.04),
            0 24px 64px rgba(0,0,0,0.65);
          animation: cardIn 0.4s cubic-bezier(0.22,1,0.36,1) both;
        }

        /* sketch corner marks */
        .auth-card::before {
          content: '';
          position: absolute;
          top: -4px; left: -4px;
          width: 18px; height: 18px;
          border-top: 2px solid #6b9fff;
          border-left: 2px solid #6b9fff;
        }
        .auth-card::after {
          content: '';
          position: absolute;
          bottom: -4px; right: -4px;
          width: 18px; height: 18px;
          border-bottom: 2px solid #6b9fff;
          border-right: 2px solid #6b9fff;
        }

        @keyframes cardIn {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1);    }
        }

        /* ── Logo ── */
        .auth-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 32px;
        }
        .auth-logo-name {
          font-family: 'Caveat', cursive;
          font-size: 22px;
          font-weight: 700;
          color: #f0ede8;
        }
        .auth-logo-pill {
          font-size: 9px;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          background: rgba(107,159,255,0.12);
          color: #6b9fff;
          border: 1px solid rgba(107,159,255,0.22);
          border-radius: 3px;
          padding: 2px 6px;
          align-self: flex-end;
          margin-bottom: 2px;
        }

        /* ── Headings ── */
        .auth-title {
          font-family: 'Caveat', cursive;
          font-size: 32px;
          font-weight: 700;
          color: #f0ede8;
          line-height: 1.1;
          margin-bottom: 6px;
        }
        .auth-subtitle {
          font-size: 11.5px;
          color: #55556a;
          margin-bottom: 30px;
          letter-spacing: 0.2px;
        }

        /* ── Fields ── */
        .auth-fields {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .auth-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .auth-label {
          font-size: 10px;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #55556a;
          font-weight: 500;
        }

        .auth-input {
          background: #0d0d0f;
          border: 1.5px solid #2a2a36;
          border-radius: 3px;
          padding: 11px 14px;
          font-family: 'DM Mono', monospace;
          font-size: 13.5px;
          color: #f0ede8;
          outline: none;
          width: 100%;
          transition: border-color 0.18s, box-shadow 0.18s;
        }
        .auth-input::placeholder { color: #38384a; }
        .auth-input:focus {
          border-color: #6b9fff;
          box-shadow: 0 0 0 3px rgba(107,159,255,0.10);
        }

        /* ── Forgot ── */
        .auth-forgot {
          text-align: right;
          margin-top: -10px;
        }
        .auth-forgot-btn {
          background: none;
          border: none;
          color: #44445a;
          font-family: 'DM Mono', monospace;
          font-size: 10.5px;
          cursor: pointer;
          letter-spacing: 0.3px;
          padding: 0;
        }
        .auth-forgot-btn:hover { color: #6b9fff; }

        /* ── Error ── */
        .auth-error {
          font-size: 11px;
          color: #ff6b6b;
          background: rgba(255,107,107,0.08);
          border: 1px solid rgba(255,107,107,0.18);
          border-radius: 3px;
          padding: 9px 13px;
          margin-top: 4px;
        }

        /* ── Primary button ── */
        .auth-btn-primary {
          margin-top: 6px;
          width: 100%;
          padding: 13px;
          background: #6b9fff;
          color: #0d0d0f;
          border: none;
          border-radius: 3px;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.5px;
          cursor: pointer;
          transition: background 0.18s, transform 0.12s, box-shadow 0.18s;
          box-shadow: 0 4px 16px rgba(107,159,255,0.28);
        }
        .auth-btn-primary:hover:not(:disabled) {
          background: #88b3ff;
          transform: translateY(-1px);
          box-shadow: 0 6px 22px rgba(107,159,255,0.36);
        }
        .auth-btn-primary:active:not(:disabled) { transform: translateY(0); }
        .auth-btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

        /* loading dots */
        .auth-dots { display: inline-flex; gap: 5px; align-items: center; }
        .auth-dot {
          width: 5px; height: 5px;
          background: #0d0d0f;
          border-radius: 50%;
          animation: blink 1s infinite;
        }
        .auth-dot:nth-child(2) { animation-delay: 0.16s; }
        .auth-dot:nth-child(3) { animation-delay: 0.32s; }
        @keyframes blink {
          0%,80%,100% { opacity: 0.2; transform: scale(0.75); }
          40%          { opacity: 1;   transform: scale(1);    }
        }

        /* ── Divider ── */
        .auth-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 6px 0;
        }
        .auth-divider-line { flex: 1; height: 1px; background: #2a2a36; }
        .auth-divider-label { font-size: 10.5px; color: #38384a; letter-spacing: 0.5px; }

        /* ── Google button ── */
        .auth-btn-google {
          width: 100%;
          padding: 11px;
          background: transparent;
          border: 1.5px solid #2a2a36;
          border-radius: 3px;
          color: #88889a;
          font-family: 'DM Mono', monospace;
          font-size: 12.5px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: border-color 0.18s, color 0.18s, background 0.18s;
          letter-spacing: 0.2px;
        }
        .auth-btn-google:hover {
          border-color: #44445a;
          color: #f0ede8;
          background: rgba(255,255,255,0.03);
        }

        /* ── Footer link ── */
        .auth-footer {
          text-align: center;
          font-size: 11.5px;
          color: #55556a;
          margin-top: 22px;
        }
        .auth-link {
          color: #6b9fff;
          font-family: 'DM Mono', monospace;
          font-size: 11.5px;
          text-decoration: underline;
          text-underline-offset: 2px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0 2px;
        }
        .auth-link:hover { color: #88b3ff; }

        /* ── Terms (signup only) ── */
        .auth-terms {
          font-size: 10px;
          color: #38384a;
          text-align: center;
          margin-top: 18px;
          line-height: 1.65;
        }
        .auth-terms a {
          color: #44445a;
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .auth-terms a:hover { color: #6b9fff; }
      `}</style>

      <div className="auth-root">

        {/* Background sketch doodles */}
        <svg className="auth-doodles" viewBox="0 0 1200 800" fill="none" aria-hidden="true">
          <rect x="80" y="60" width="280" height="180" rx="2"
            stroke="#e2c16a" strokeWidth="1.8" strokeDasharray="6 4" opacity="0.12" />
          <path d="M500 140 L620 140 M600 124 L620 140 L600 156"
            stroke="#6b9fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.18" />
          <circle cx="980" cy="130" r="64"
            stroke="#ff8a6b" strokeWidth="1.8" strokeDasharray="5 3" opacity="0.14" />
          <path d="M40 480 Q90 460 140 480 Q190 500 240 480 Q290 460 340 480"
            stroke="#a78bfa" strokeWidth="1.5" fill="none" opacity="0.16" />
          <path d="M1060 460 L1090 492 L1060 524 L1030 492 Z"
            stroke="#6b9fff" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.12" />
          <line x1="820" y1="640" x2="1060" y2="640" stroke="#e2c16a" strokeWidth="1.3" opacity="0.11" />
          <line x1="845" y1="656" x2="1040" y2="656" stroke="#e2c16a" strokeWidth="1.3" opacity="0.08" />
          <path d="M100 680 L116 638 L138 633 L143 654 Z"
            stroke="#6b9fff" strokeWidth="1.4" strokeDasharray="3 2" opacity="0.15" fill="none" />
        </svg>

        <div className="auth-card">

          {/* Logo */}
          <div className="auth-logo">
            <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect x="1" y="1" width="34" height="34" rx="4" stroke="#2e2e38" strokeWidth="1.5" />
              <path d="M7 27 L15 11 L21 21 L25 15 L30 27"
                stroke="#6b9fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <circle cx="15" cy="11" r="2.2" fill="#e2c16a" />
              <circle cx="25" cy="15" r="2.2" fill="#ff8a6b" />
            </svg>
            <span className="auth-logo-name">Sketchboard</span>
            <span className="auth-logo-pill">beta</span>
          </div>

          {/* Title */}
          <h1 className="auth-title">
            {isSignIn ? "Welcome back" : "Create account"}
          </h1>
          <p className="auth-subtitle">
            {isSignIn
              ? "Sign in to continue drawing."
              : "Start drawing. No credit card required."}
          </p>

          {/* Fields */}
          <div className="auth-fields">

            {/* Name — signup only */}
            {!isSignIn && (
              <div className="auth-field">
                <label className="auth-label" htmlFor="auth-name">Display name</label>
                <input
                  id="auth-name"
                  className="auth-input"
                  type="text"
                  placeholder="Ada Lovelace"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div className="auth-field">
              <label className="auth-label" htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                className="auth-input"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                className="auth-input"
                type="password"
                placeholder={isSignIn ? "••••••••" : "Min. 8 characters"}
                autoComplete={isSignIn ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* Forgot — signin only */}
            {isSignIn && (
              <div className="auth-forgot">
                <button type="button" className="auth-forgot-btn">
                  forgot password?
                </button>
              </div>
            )}

            {/* Error */}
            {error && <p className="auth-error">{error}</p>}

            {/* Submit */}
            <button
              type="button"
              className="auth-btn-primary"
              disabled={loading}
              onClick={handleSubmit}
            >
              {loading ? (
                <span className="auth-dots">
                  <span className="auth-dot" />
                  <span className="auth-dot" />
                  <span className="auth-dot" />
                </span>
              ) : isSignIn ? (
                "Sign in →"
              ) : (
                "Create account →"
              )}
            </button>

            {/* Divider */}
            <div className="auth-divider">
              <span className="auth-divider-line" />
              <span className="auth-divider-label">or</span>
              <span className="auth-divider-line" />
            </div>

            {/* Google */}
            <button type="button" className="auth-btn-google">
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
          </div>

          {/* Switch page link */}
          <p className="auth-footer">
            {isSignIn ? "Don't have an account?" : "Already have an account?"}
            {" "}
            <a className="auth-link" href={isSignIn ? "/signup" : "/signin"}>
              {isSignIn ? "Sign up" : "Sign in"}
            </a>
          </p>

          {/* Terms — signup only */}
          {!isSignIn && (
            <p className="auth-terms">
              By creating an account you agree to our{" "}
              <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
            </p>
          )}
        </div>
      </div>
    </>
  );
}