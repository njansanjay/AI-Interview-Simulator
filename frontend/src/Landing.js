import { useEffect, useRef } from "react";
import { GoogleLogin } from "@react-oauth/google";

const iconPaths = {
  arrow: "M4 12h15m-6-6 6 6-6 6",
  home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z",
  interview: "M8 5h8m-8 5h8m-8 5h5M5 2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-8l-5 3v-3H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z",
  practice: "m13 2-9 12h7l-1 8 10-12h-7l1-8Z",
  performance: "M4 3v17h17M8 15l4-4 3 2 5-6m-4 0h4v4",
  admin: "M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Zm-3-10 2 2 4-4",
  clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  microphone: "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0V5ZM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6",
  close: "m6 6 12 12M18 6 6 18",
  logout: "M12 4H4v16h8m-2-8h11m-4-4 4 4-4 4",
};

export function Icon({ name, size = 22 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={iconPaths[name]} />
    </svg>
  );
}

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark"><Icon name="interview" size={19} /></span>
      <span>AI Interview Simulator</span>
    </span>
  );
}

const features = [
  { icon: "practice", title: "Quick Practice", description: "Work through technical questions one topic at a time." },
  { icon: "clock", title: "Timed mock interviews", description: "Practice a full set of questions under interview conditions." },
  { icon: "performance", title: "AI feedback", description: "Get a score and feedback on written or spoken answers." },
];

export default function Landing({ onSignIn, onSignUp, children }) {
  return (
    <div className="landing">
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand-link" href="#top"><Brand /></a>
          <a className="site-nav-link" href="#features">How it works</a>
          <div className="button-row">
            <button className="ghost" onClick={onSignIn}>Sign in</button>
            <button onClick={onSignUp}>Get started <Icon name="arrow" size={17} /></button>
          </div>
        </div>
      </header>

      <main id="top" className="site-main">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="hero-copy">
            <h1 id="landing-title">Get ready for your<br className="hero-break" /> next <em>interview.</em></h1>
            <p>Answer real technical questions, practice speaking under a timer, and see where you can improve with AI feedback.</p>
            <div className="button-row hero-actions">
              <button onClick={onSignUp}>Start practicing <Icon name="arrow" size={19} /></button>
              <a className="text-link" href="#features">Explore features</a>
            </div>
          </div>

          <div className="preview-stage">
            <div className="preview-art" aria-hidden="true">
              <span className="art-grid" />
              <span className="art-sunset" />
              <span className="art-orbit" />
              <span className="art-steps" />
            </div>
            <div className="preview-note preview-note-voice"><span className="icon-tile"><Icon name="microphone" size={19} /></span><strong>Voice practice</strong></div>
            <div className="preview-card">
              <div className="preview-header">
                <span className="icon-tile"><Icon name="interview" size={21} /></span>
                <div><strong>Mock interview</strong><span>Sample question</span></div>
                <span className="preview-time"><Icon name="clock" size={15} /> 0:30</span>
              </div>
              <div className="preview-body">
                <span className="preview-topic">OPERATING SYSTEMS</span>
                <p>What is the difference between a process and a thread?</p>
                <div className="preview-answer"><Icon name="microphone" size={18} /> Type or speak your answer</div>
              </div>
              <div className="preview-footer"><span>Question 1 of 10</span><div className="preview-progress" /></div>
            </div>
            <div className="preview-note preview-note-score"><span className="icon-tile"><Icon name="performance" size={19} /></span><strong>AI feedback</strong></div>
          </div>
        </section>

        <section id="features" className="feature-section" aria-labelledby="features-title">
          <h2 id="features-title">Practice your way</h2>
          <div className="feature-grid">
            {features.map(({ icon, title, description }) => (
              <article className="feature" key={icon}>
                <span className="icon-tile"><Icon name={icon} /></span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
        </section>
      </main>
      {children}
    </div>
  );
}

export function AuthDialog({ mode, action, onModeChange, onActionChange, onClose, onSubmit, onGoogle, username, onUsernameChange, password, onPasswordChange, pending, error }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const isAdmin = mode === "admin";
  const isSignup = !isAdmin && action === "signup";
  const title = isAdmin ? "Admin sign in" : isSignup ? "Create your account" : "Student sign in";

  return (
    <dialog ref={dialogRef} className="auth-dialog" aria-labelledby="auth-title" onCancel={onClose}>
      <div className="auth-heading">
        <span className="icon-tile"><Icon name="interview" /></span>
        <button className="ghost icon-button" aria-label="Close sign-in dialog" onClick={onClose}><Icon name="close" /></button>
      </div>
      <h2 id="auth-title">{title}</h2>
      <div className="auth-options" aria-label="Account type">
        <button className="ghost" aria-pressed={!isAdmin} disabled={pending} onClick={() => onModeChange("student")}>Student</button>
        <button className="ghost" aria-pressed={isAdmin} disabled={pending} onClick={() => onModeChange("admin")}>Admin</button>
      </div>
      {!isAdmin && process.env.REACT_APP_GOOGLE_CLIENT_ID && (
        <div className="google-signin">
          <GoogleLogin onSuccess={onGoogle} onError={() => onGoogle(null)} />
        </div>
      )}
      <form onSubmit={onSubmit} className="auth-form">
        <label>{isAdmin ? "Username" : "Email address"}
          <input autoComplete="username" type={isAdmin ? "text" : "email"} value={username} onChange={event => onUsernameChange(event.target.value)} required />
        </label>
        <label>Password
          <input autoComplete={isSignup ? "new-password" : "current-password"} type="password" value={password} onChange={event => onPasswordChange(event.target.value)} required />
        </label>
        {error && <p className="notice" role="status">{error}</p>}
        <button disabled={pending}>{pending ? "Please wait…" : isSignup ? "Create account" : "Sign in"}</button>
      </form>
      {!isAdmin && (
        <p className="auth-alternate">
          {isSignup ? "Already have an account?" : "New to the simulator?"}{" "}
          <button className="link-button" disabled={pending} onClick={() => onActionChange(isSignup ? "login" : "signup")}>{isSignup ? "Sign in" : "Create an account"}</button>
        </p>
      )}
    </dialog>
  );
}
