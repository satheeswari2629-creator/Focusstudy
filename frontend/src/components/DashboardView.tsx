import { APPS } from '../data/apps';
import type { PeriodDays, StudySchedule } from '../types';

interface DashboardViewProps {
  streak: number;
  freezes: number;
  completedToday: boolean;
  bestStreak: number;
  periodDays: PeriodDays;
  schedules: StudySchedule[];
  onSetPeriod: (days: PeriodDays) => void;
  onOpenAddModal: () => void;
  onStartSchedule: (schedule: StudySchedule) => void;
}

export function DashboardView({
  streak,
  freezes,
  completedToday,
  bestStreak,
  periodDays,
  schedules,
  onSetPeriod,
  onOpenAddModal,
  onStartSchedule,
}: DashboardViewProps) {
  const cells = Array.from({ length: periodDays }, (_, i) => {
    const isToday = i === periodDays - 1;
    let status: 'empty' | 'done' | 'freeze' = 'empty';
    if (isToday) {
      status = completedToday ? 'done' : 'empty';
    } else if (i >= periodDays - streak - (completedToday ? 0 : 1)) {
      status = 'done';
    } else if (i === 2 && periodDays >= 14) {
      status = 'freeze';
    }
    return { index: i, isToday, status };
  });

  const doneCount = cells.filter((c) => c.status === 'done').length;

  return (
    <section className="view active">
      <div className="grid-4">
        <div className="card">
          <div className="kpi-label">Current Streak</div>
          <div className="kpi-val" style={{ color: '#fbbf24' }}>
            {streak} days
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Goal: 1 session / day</div>
        </div>
        <div className="card">
          <div className="kpi-label">Streak Freezes</div>
          <div className="kpi-val" style={{ color: '#67e8f9' }}>
            {freezes} ❄️
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>+1 earned every 7 days</div>
        </div>
        <div className="card">
          <div className="kpi-label">Today&apos;s Status</div>
          <div
            className="kpi-val"
            style={{ color: completedToday ? '#10b981' : '#f59e0b' }}
          >
            {completedToday ? 'Completed ✓' : 'Pending'}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Complete 1 block today</div>
        </div>
        <div className="card">
          <div className="kpi-label">Longest Streak</div>
          <div className="kpi-val">{bestStreak} days</div>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Personal record</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="row">
            <div>
              <h2 style={{ fontSize: '17px' }}>Streak &amp; Period History</h2>
              <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                {doneCount} of {periodDays} days completed • {doneCount * 50} total focus minutes
              </p>
            </div>
            <div className="tabs">
              <button
                type="button"
                className={`tab ${periodDays === 7 ? 'active' : ''}`}
                onClick={() => onSetPeriod(7)}
              >
                7 Days
              </button>
              <button
                type="button"
                className={`tab ${periodDays === 14 ? 'active' : ''}`}
                onClick={() => onSetPeriod(14)}
              >
                14 Days
              </button>
              <button
                type="button"
                className={`tab ${periodDays === 28 ? 'active' : ''}`}
                onClick={() => onSetPeriod(28)}
              >
                Exam Period
              </button>
            </div>
          </div>

          <div className="heatmap">
            {cells.map((cell) => {
              const classes = [
                'heat-cell',
                cell.status === 'done' ? 'done' : '',
                cell.status === 'freeze' ? 'freeze' : '',
                cell.isToday ? 'today' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <div key={cell.index} className={classes}>
                  {cell.status === 'done' ? '✓' : cell.status === 'freeze' ? '❄️' : ''}
                </div>
              );
            })}
          </div>

          <div className="row" style={{ fontSize: '12px', color: 'var(--muted)' }}>
            <span>✓ Completed • ❄️ Freeze Used • Gold Border = Today</span>
          </div>
        </div>

        <div className="card">
          <div className="row">
            <h2 style={{ fontSize: '17px' }}>Today&apos;s Fixed Blocks</h2>
            <button type="button" className="btn sm" onClick={onOpenAddModal}>
              + New Block
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {schedules.map((s) => {
              const names = s.allowed
                .map((id) => APPS.find((a) => a.id === id)?.name)
                .filter(Boolean)
                .join(', ');
              return (
                <div key={s.id} className="card" style={{ padding: '14px' }}>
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
        </div>
      </div>
    </section>
  );
}
