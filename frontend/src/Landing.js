import { useEffect, useRef } from "react";
import WorldScene from "./WorldScene";
import { GoogleLogin } from "@react-oauth/google";

const iconPaths = {
  chevron: "m9 5 7 7-7 7",
  microphone: "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0V5ZM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6",
  close: "m6 6 12 12M18 6 6 18",
};

export function Icon({ name, size = 22 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={iconPaths[name]} />
    </svg>
  );
}

export function Brand() {
  return <span className="brand"><span className="grass-block" aria-hidden="true"/><span>InterviewCraft<small>AI INTERVIEW SIMULATOR</small></span></span>;
}

export default function Landing({ onSignIn, onSignUp, onSelectTopic, children }) {
  return (
    <div className="landing-shell" id="home">

      {/* NAVBAR */}
      <nav className="navbar">
        <a className="brand-link" href="#home"><Brand /></a><div className="nav-links"><a href="#features">How it works</a><a href="#worlds">Explore worlds</a></div>

        <div>
          <button
            className="secondary"
            onClick={onSignIn}
          >
            Login
          </button>

          <button
            onClick={onSignUp}
          >
            Signup
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
<section className="hero">

  <div className="hero-art"><WorldScene /></div>
  <div className="hero-content">
    <div className="eyebrow"><span className="status-dot"/> YOUR NEXT CHAPTER STARTS HERE</div>
    <h1>Build skills.<br/>Craft answers.<br/><span>Level up.</span></h1>
    <p>Great interviews are built, one answer at a time. Explore technical questions, practice with AI, and craft your next opportunity.</p>
    <div className="hero-buttons">
      <button className="hero-btn" onClick={onSignIn}>Start your adventure <span aria-hidden="true">&#8599;</span></button>
      <a className="text-link" href="#features"><span className="play-icon">&#8599;</span> How it works</a>
    </div>
    <div className="hero-note"><span>&#8599;</span> Your pace. Your progress. Your world.</div>
  </div>
  <div className="world-caption"><span className="status-dot"/> OVERWORLD <span>01 / A fresh start</span></div>

</section>

      {/* FEATURES */}
<div className="section-heading" id="features"><span className="eyebrow">A LITTLE PRACTICE. A BIGGER WORLD.</span><h2>Everything you need to grow.</h2><p>Gather knowledge. Put it to work. See how far you can go.</p></div>
<section className="features">

  <div className="feature-card">
    <div className="icon">🎤</div>
    <h3>Voice Interviews</h3>
    <p>
      Answer questions naturally using speech recognition.
    </p>
  </div>

  <div className="feature-card">
    <div className="icon">🤖</div>
    <h3>AI Feedback</h3>
    <p>
      Get instant scoring and feedback for every response.
    </p>
  </div>

  <div className="feature-card">
    <div className="icon">⚡</div>
    <h3>Quick Practice</h3>
    <p>
      Generate topic-based interview questions instantly.
    </p>
  </div>

  <div className="feature-card">
    <div className="icon">🏆</div>
    <h3>Leaderboard</h3>
    <p>
      Track performance and compete with other students.
    </p>
  </div>

</section>

      <section className="worlds-section" id="worlds">
        <div className="section-heading"><span className="eyebrow">CHOOSE YOUR BIOME</span><h2>A world of things to learn.</h2></div>
        <div className="biome-grid">{[
          ["forest", "01", "Operating Systems", "Explore processes, memory & scheduling.", "os"],
          ["desert", "02", "Databases", "Dig into queries, keys & transactions.", "dbms"],
          ["snow", "03", "Object-Oriented Design", "Build with classes, objects & patterns.", "oops"]
        ].map(([biome, number, title, description, value]) => <button className={"biome-card " + biome} key={biome} onClick={() => { onSelectTopic(value); onSignIn(); }}><div className="biome-art"><span className="pixel-tree"/><span className="biome-number">WORLD {number}</span></div><div className="biome-copy"><h3>{title}</h3><p>{description}</p><span className="biome-arrow">&#8599;</span></div></button>)}</div>
      </section>
      <footer className="site-footer"><span className="brand"><span className="grass-block"/> InterviewCraft</span><p>Build confidence, one block at a time.</p><small>An independent Minecraft-inspired interview experience.</small></footer>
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
      <div className="auth-landscape"><WorldScene /></div>
      <span className="eyebrow">WELCOME TO YOUR WORLD</span>
      <div className="auth-heading">
        <h2 id="auth-title">{title}</h2>
        <button className="ghost icon-button" aria-label="Close sign-in dialog" onClick={onClose}><Icon name="close" /></button>
      </div>
      <div className="auth-options" role="group" aria-label="Account type">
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
