import { useState } from 'react';
import { APPS } from '../data/apps';
import type { StudySchedule } from '../types';

interface PreStartModalProps {
  schedule: StudySchedule;
  onClose: () => void;
  onConfirm: (allowedIds: string[]) => void;
}

export function PreStartModal({ schedule, onClose, onConfirm }: PreStartModalProps) {
  const [selected, setSelected] = useState<string[]>([...schedule.allowed]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="row">
          <h2>Allowed Apps — {schedule.subject}</h2>
          <button type="button" className="btn sm secondary" onClick={onClose}>
            ✕
          </button>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
          Confirm which apps are allowed for this session. Non-allowed apps stay locked through
          Focus and Short Breaks.
        </p>
        <div
          className="grid-2"
          style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}
        >
          {APPS.map((app) => {
            const allowed = selected.includes(app.id);
            return (
              <button
                key={app.id}
                type="button"
                className={`app-card ${allowed ? 'allowed' : ''}`}
                onClick={() => toggle(app.id)}
              >
                <div className="app-icon">{app.icon}</div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>{app.name}</div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: allowed ? '#6ee7b7' : 'var(--muted)',
                    }}
                  >
                    {allowed ? 'Allowed' : 'Locked'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn" onClick={() => onConfirm(selected)}>
            Lock Distractions &amp; Start
          </button>
        </div>
      </div>
    </div>
  );
}
