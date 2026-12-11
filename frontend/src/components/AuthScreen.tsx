import { useState, type FormEvent } from 'react';

interface AuthScreenProps {
  defaultEmail: string;
  onLogin: (email: string) => void;
}

export function AuthScreen({ defaultEmail, onLogin }: AuthScreenProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('••••••••••');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onLogin(email.trim() || 'alex.student@uni.edu');
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-hero">
        <div style={{ fontSize: '44px' }}>🎯</div>
        <h1>Study with fixed blocks, chosen apps, and real streaks.</h1>
        <p>
          FocusStudy helps students lock out distracting apps &amp; websites during exam prep, keep
          short breaks distraction-free, and stay consistent with daily streak tracking.
        </p>
        <div className="row" style={{ justifyContent: 'flex-start', gap: '12px', marginTop: '8px' }}>
          <span className="badge">Fixed Timetables</span>
          <span className="badge green">Custom App Allowlist</span>
          <span className="badge amber">Streak Freezes</span>
        </div>
      </div>

      <div className="auth-panel">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h2>Sign in to FocusStudy</h2>
          <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
            Email &amp; password account for cloud streak sync.
          </p>
          <div>
            <label htmlFor="loginEmail">Email Address</label>
            <input
              id="loginEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="loginPass">Password</label>
            <input
              id="loginPass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn">
            Sign In / Create Account
          </button>
        </form>
      </div>
    </div>
  );
}
