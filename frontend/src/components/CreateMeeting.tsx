import { useState } from 'react';

interface CreateMeetingProps {
  token: string;
  notify: (msg: string, type?: 'success' | 'error') => void;
  onCreated: (id: string) => void;
}

export default function CreateMeeting({ token, notify, onCreated }: CreateMeetingProps) {
  const [payload, setPayload] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let parsedPayload;
      try {
        parsedPayload = JSON.parse(payload);
      } catch (err) {
        throw new Error('Invalid JSON format. Please ensure you pasted valid JSON.');
      }

      if (!parsedPayload.title || !parsedPayload.meetingDate || !parsedPayload.transcript) {
        throw new Error('JSON is missing required fields (title, meetingDate, transcript).');
      }

      const res = await fetch('/api/meetings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(parsedPayload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to create meeting');

      notify('Meeting created successfully!');
      onCreated(data.data.id);
    } catch (err: any) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="section-title">Add Meeting (JSON Payload)</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Paste Complete JSON Payload Here</label>
          <textarea 
            required 
            placeholder={'{\n  "title": "Sprint Planning",\n  "participants": ["alice@example.com"],\n  "meetingDate": "2026-05-20T10:00:00Z",\n  "transcript": [...]\n}'}
            value={payload}
            onChange={e => setPayload(e.target.value)}
            style={{ minHeight: '350px', fontFamily: 'monospace', fontSize: '0.9rem' }}
          />
        </div>
        <button type="submit" className="primary" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Save Meeting'}
        </button>
      </form>
    </div>
  );
}
