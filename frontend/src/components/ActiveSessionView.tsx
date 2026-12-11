import { APPS } from '../data/apps';
import type { ActiveSession, AppItem } from '../types';
import { formatTimer } from '../utils/storage';

interface ActiveSessionViewProps {
  session: ActiveSession;
  onSkipPhase: () => void;
  onCompleteSession: () => void;
  onAbandonSession: () => void;
  onTestApp: (app: AppItem, isAllowed: boolean, formattedTime: string) => void;
}

export function ActiveSessionView({
  session,
  onSkipPhase,
  onCompleteSession,
  onAbandonSession,
  onTestApp,
}: ActiveSessionViewProps) {
  const formattedTime = formatTimer(session.secondsLeft);

  const panelClass =
    session.phase === 'short_break'
      ? 'timer-panel short-break'
      : session.phase === 'long_break'
        ? 'timer-panel long-break'
        : 'timer-panel';

  const phaseMeta =
    session.phase === 'focus'
      ? {
          title: 'FOCUS MODE • ALLOWLIST ENFORCED',
          color: '#a5b4fc',
          desc: 'Only your chosen study apps can be opened.',
        }
      : session.phase === 'short_break'
        ? {
            title: 'SHORT BREAK • DISTRACTIONS STILL LOCKED',
            color: '#fcd34d',
            desc: 'Non-allowed apps stay locked during short breaks.',
          }
        : {
            title: 'LONG BREAK • ALL APPS UNLOCKED',
            color: '#6ee7b7',
            desc: 'Guilt-free break! All apps are temporarily unlocked.',
          };

  return (
    <section className="view active">
      <div className="grid-2">
        <div className={panelClass}>
          <span className="badge">{session.schedule.subject}</span>
          <div
            style={{
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: phaseMeta.color,
            }}
          >
            {phaseMeta.title}
          </div>
          <div className="timer-digits">{formattedTime}</div>
          <p style={{ fontSize: '13px', color: 'var(--muted)' }}>{phaseMeta.desc}</p>
          <div className="row" style={{ marginTop: '8px' }}>
            <button type="button" className="btn secondary" onClick={onSkipPhase}>
              Skip to Next Phase ⏭
            </button>
            <button type="button" className="btn" onClick={onCompleteSession}>
              Complete Session ✓
            </button>
            <button type="button" className="btn danger" onClick={onAbandonSession}>
              End Early
            </button>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '17px' }}>Test App / Site Access During Session</h2>
          <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
            Click any app or site below to test how FocusStudy handles it in the current phase:
          </p>
          <div
            className="grid-2"
            style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}
          >
            {APPS.map((app) => {
              const isAllowed =
                session.phase === 'long_break' ||
                session.schedule.allowed.includes(app.id);
              return (
                <button
                  key={app.id}
                  type="button"
                  className={`app-card ${isAllowed ? 'allowed' : ''}`}
                  onClick={() => onTestApp(app, isAllowed, formattedTime)}
                >
                  <div className="app-icon">{app.icon}</div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>{app.name}</div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: isAllowed ? '#6ee7b7' : '#fca5a5',
                      }}
                    >
                      {isAllowed ? '🟢 Open' : '🔒 Locked'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
