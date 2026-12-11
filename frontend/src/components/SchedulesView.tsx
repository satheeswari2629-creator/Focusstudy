import { APPS } from '../data/apps';
import type { StudySchedule } from '../types';

interface SchedulesViewProps {
  schedules: StudySchedule[];
  onOpenAddModal: () => void;
  onStartSchedule: (schedule: StudySchedule) => void;
}

export function SchedulesView({
  schedules,
  onOpenAddModal,
  onStartSchedule,
}: SchedulesViewProps) {
  return (
    <section className="view active">
      <div className="row">
        <div>
          <h2>Fixed Study Schedules</h2>
          <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>
            Set fixed start/end times, break intervals, and custom allowed apps per block.
          </p>
        </div>
        <button type="button" className="btn" onClick={onOpenAddModal}>
          + Add Fixed Block
        </button>
      </div>

      <div className="grid-3">
        {schedules.map((s) => {
          const names = s.allowed
            .map((id) => APPS.find((a) => a.id === id)?.name)
            .filter(Boolean)
            .join(', ');
          return (
            <div key={s.id} className="card">
              <div className="row">
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700 }}>{s.subject}</div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '3px' }}>
                    ⏰ {s.start} – {s.end} • {s.focus}/{s.shortBreak}m
                  </div>
                </div>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => onStartSchedule(s)}
                >
                  Start
                </button>
              </div>
              <div style={{ fontSize: '12px', color: '#a5b4fc' }}>
                Allowed: {names || 'None'}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
