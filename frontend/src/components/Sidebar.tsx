import type { ViewName } from '../types';

interface SidebarProps {
  activeView: ViewName;
  hasActiveSession: boolean;
  email: string;
  onSelectView: (view: ViewName) => void;
  onLogout: () => void;
}

export function Sidebar({
  activeView,
  hasActiveSession,
  email,
  onSelectView,
  onLogout,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div>
        <div className="brand">
          🎯 <span>FocusStudy</span>
        </div>
        <div className="nav-list">
          <button
            type="button"
            className={`nav-btn ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => onSelectView('dashboard')}
          >
            📊 Dashboard
          </button>
          <button
            type="button"
            className={`nav-btn ${activeView === 'schedules' ? 'active' : ''}`}
            onClick={() => onSelectView('schedules')}
          >
            📅 Fixed Schedules
          </button>
          <button
            type="button"
            className={`nav-btn ${activeView === 'allowlist' ? 'active' : ''}`}
            onClick={() => onSelectView('allowlist')}
          >
            🛡️ App Allowlist
          </button>
          {hasActiveSession && (
            <button
              type="button"
              className={`nav-btn ${activeView === 'session' ? 'active' : ''}`}
              onClick={() => onSelectView('session')}
            >
              ⏱️ Active Session
            </button>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: '14px' }}>
        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Signed in as</div>
        <div style={{ fontSize: '13px', fontWeight: 600, wordBreak: 'break-all' }}>{email}</div>
        <button type="button" className="btn sm secondary" onClick={onLogout}>
          Log out
        </button>
      </div>
    </aside>
  );
}
