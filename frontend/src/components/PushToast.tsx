interface PushToastProps {
  message: string;
  onDismiss: () => void;
}

export function PushToast({ message, onDismiss }: PushToastProps) {
  return (
    <div className="toast">
      <div style={{ fontSize: '24px' }}>🔥</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#fcd34d' }}>
          8:00 PM Reminder — Streak at Risk!
        </div>
        <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '4px' }}>{message}</div>
      </div>
      <button type="button" className="btn sm secondary" onClick={onDismiss}>
        Dismiss
      </button>
    </div>
  );
}
