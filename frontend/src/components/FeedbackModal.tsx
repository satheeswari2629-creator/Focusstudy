import type { FeedbackInfo } from '../types';

interface FeedbackModalProps {
  feedback: FeedbackInfo;
  onClose: () => void;
}

export function FeedbackModal({ feedback, onClose }: FeedbackModalProps) {
  return (
    <div className="modal-backdrop">
      <div className="modal" style={{ textAlign: 'center', alignItems: 'center' }}>
        <div style={{ fontSize: '48px' }}>{feedback.icon}</div>
        <h2>{feedback.title}</h2>
        <p style={{ fontSize: '14px', color: '#cbd5e1', lineHeight: 1.5 }}>{feedback.body}</p>
        <button type="button" className="btn" onClick={onClose}>
          OK
        </button>
      </div>
    </div>
  );
}
