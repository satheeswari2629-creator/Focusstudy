import { APPS } from '../data/apps';

interface AllowlistViewProps {
  defaultAllowed: string[];
  onToggleApp: (appId: string) => void;
}

export function AllowlistView({ defaultAllowed, onToggleApp }: AllowlistViewProps) {
  return (
    <section className="view active">
      <div>
        <h2>Default Allowed Apps &amp; Study Sites</h2>
        <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>
          Select which apps/tools stay accessible during study sessions. You can also adjust this
          right before starting any session.
        </p>
      </div>

      <div className="grid-3">
        {APPS.map((app) => {
          const allowed = defaultAllowed.includes(app.id);
          return (
            <button
              key={app.id}
              type="button"
              className={`app-card ${allowed ? 'allowed' : ''}`}
              onClick={() => onToggleApp(app.id)}
            >
              <div className="app-icon">{app.icon}</div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>{app.name}</div>
                <div
                  style={{
                    fontSize: '11px',
                    color: allowed ? '#6ee7b7' : 'var(--muted)',
                  }}
                >
                  {allowed ? 'Allowed in session' : 'Blocked in session'}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
