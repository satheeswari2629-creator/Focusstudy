import { useState, type FormEvent } from 'react';

interface AddScheduleModalProps {
  onClose: () => void;
  onSave: (data: {
    subject: string;
    start: string;
    end: string;
    focus: number;
    shortBreak: number;
    longBreak: number;
  }) => void;
}

export function AddScheduleModal({ onClose, onSave }: AddScheduleModalProps) {
  const [subject, setSubject] = useState('');
  const [start, setStart] = useState('16:00');
  const [end, setEnd] = useState('17:30');
  const [preset, setPreset] = useState('50,10,15');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const [focus, shortBreak, longBreak] = preset.split(',').map(Number);
    onSave({
      subject: subject.trim() || 'Exam Review',
      start: start || '16:00',
      end: end || '17:30',
      focus,
      shortBreak,
      longBreak,
    });
  };

  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={handleSubmit}>
        <div className="row">
          <h2>New Fixed Study Block</h2>
          <button type="button" className="btn sm secondary" onClick={onClose}>
            ✕
          </button>
        </div>
        <div>
          <label htmlFor="newSubject">Subject / Exam Topic</label>
          <input
            id="newSubject"
            placeholder="e.g., Linear Algebra"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
        <div className="row">
          <div style={{ flex: 1 }}>
            <label htmlFor="newStart">Start Time</label>
            <input
              id="newStart"
              type="time"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="newEnd">End Time</label>
            <input
              id="newEnd"
              type="time"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label htmlFor="newPreset">Focus / Break Preset</label>
          <select
            id="newPreset"
            value={preset}
            onChange={(e) => setPreset(e.target.value)}
          >
            <option value="50,10,15">50m Focus / 10m Short Break / 15m Long Break</option>
            <option value="25,5,15">25m Focus / 5m Short Break / 15m Long Break</option>
          </select>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn">
            Save Block
          </button>
        </div>
      </form>
    </div>
  );
}
