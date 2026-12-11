import type { ViewName } from '../types';

interface TopbarProps {
  activeView: ViewName;
  streak: number;
  onSimulatePush: () => void;
  onResetDemo: () => void;
}

const VIEW_TITLES: Record<ViewName, string> = {
  dashboard: 'Dashboard',
  schedules: 'Fixed Schedules',
  allowlist: 'App Allowlist',
  session: 'Active Session',
};

export function Topbar({ activeView, streak, onSimulatePush, onResetDemo }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="row" style={{ gap: '12px' }}>
        <strong style={{ fontSize: '16px' }}>{VIEW_TITLES[activeView]}</strong>
        <span className="badge amber">🔥 {streak}-day streak</span>
      </div>
      <div className="row" style={{ gap: '8px' }}>
        <button type="button" className="btn sm secondary" onClick={onSimulatePush}>
          Simulate 8 PM Streak Alert
        </button>
        <button type="button" className="btn sm secondary" onClick={onResetDemo}>
          Reset Demo
        </button>
      </div>
    </header>
  );
}
