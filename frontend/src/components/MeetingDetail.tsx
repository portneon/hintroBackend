import { useState, useEffect } from 'react';

interface MeetingDetailProps {
  token: string;
  meetingId: string;
  notify: (msg: string, type?: 'success' | 'error') => void;
  onLogout: () => void;
}

export default function MeetingDetail({ token, meetingId, notify, onLogout }: MeetingDetailProps) {
  const [meeting, setMeeting] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/meetings/${meetingId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) onLogout();
        throw new Error(data.error?.message || 'Failed to fetch details');
      }
      setMeeting(data.data);
    } catch (err: any) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [meetingId, token]);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch(`/api/meetings/${meetingId}/analyze`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Analysis failed');
      
      notify('Analysis completed successfully!');
      fetchDetail();
    } catch (err: any) {
      notify(err.message, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUpdateStatus = async (actionItemId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/action-items/${actionItemId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to update status');
      notify('Status updated successfully!');
      fetchDetail();
    } catch (err: any) {
      notify(err.message, 'error');
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}><span className="spinner" /> Loading...</div>;
  if (!meeting) return null;

  return (
    <div>
      <div className="meeting-detail-header">
        <h2 style={{ marginBottom: '8px' }}>{meeting.title}</h2>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span className="meeting-date">{new Date(meeting.meetingDate).toLocaleString()}</span>
          {meeting.analysis ? (
            <span className="badge success">Analyzed</span>
          ) : (
            <span className="badge">Unanalyzed</span>
          )}
        </div>
      </div>

      {!meeting.analysis && (
        <div style={{ marginBottom: '24px' }}>
          <button className="primary" onClick={handleAnalyze} disabled={analyzing} style={{ maxWidth: '200px' }}>
            {analyzing ? <><span className="spinner" /> Running...</> : '✨ Run AI Analysis'}
          </button>
        </div>
      )}

      {meeting.analysis && (
        <div className="analysis-results">
          <div className="analysis-block">
            <h3>Overview</h3>
            <div className="analysis-item">{meeting.analysis.summary.overview}</div>
          </div>
          
          <div className="analysis-block">
            <h3>Key Points</h3>
            {meeting.analysis.summary.keyPoints.map((kp: any, i: number) => (
              <div key={i} className="analysis-item">
                {kp.point}
                <div style={{ marginTop: '8px' }}>
                  {kp.citations.map((c: any, j: number) => (
                    <span key={j} className="citation">🕒 {c.timestamp} | {c.speaker}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="analysis-block">
            <h3>Decisions</h3>
            {meeting.analysis.decisions.map((d: any, i: number) => (
              <div key={i} className="analysis-item">
                {d.decision}
                <div style={{ marginTop: '8px' }}>
                  {d.citations.map((c: any, j: number) => (
                    <span key={j} className="citation">🕒 {c.timestamp} | {c.speaker}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="analysis-block" style={{ borderLeftColor: '#f59e0b' }}>
            <h3 style={{ color: '#fbd38d' }}>Action Items</h3>
            {meeting.actionItems?.map((ai: any, i: number) => (
              <div key={i} className="analysis-item" style={{ borderLeftColor: '#f59e0b' }}>
                <strong>{ai.task}</strong> — <span style={{ color: 'var(--text-muted)' }}>@{ai.assignee}</span>
                {ai.dueDate && <span style={{ fontSize: '0.8rem', marginLeft: '8px' }}>Due: {new Date(ai.dueDate).toLocaleDateString()}</span>}
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <select 
                    value={ai.status}
                    onChange={(e) => handleUpdateStatus(ai.id, e.target.value)}
                    style={{ background: 'rgba(15, 23, 42, 0.8)', color: 'white', border: '1px solid var(--card-border)', padding: '4px 8px', borderRadius: '4px' }}
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                </div>
                
                {ai.reminders && ai.reminders.length > 0 && (
                  <div style={{ marginTop: '12px', background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Cron Notifications:</div>
                    {ai.reminders.map((rem: any, j: number) => (
                      <div key={j} style={{ fontSize: '0.75rem', borderLeft: '2px solid var(--primary)', paddingLeft: '8px', marginBottom: '8px' }}>
                        <span style={{ color: rem.status === 'sent' ? 'var(--success)' : 'var(--danger)' }}>[{rem.status.toUpperCase()}]</span> 
                        <span style={{ marginLeft: '4px', color: 'var(--text-muted)' }}>Integration: <strong style={{ color: '#e2e8f0' }}>{rem.channel?.toUpperCase()}</strong></span>
                        <span style={{ marginLeft: '8px', color: 'var(--text-muted)' }}>{new Date(rem.sentAt).toLocaleString()}</span>
                        <div style={{ marginTop: '4px', color: '#e2e8f0', background: 'rgba(255,255,255,0.05)', padding: '6px', borderRadius: '4px', fontFamily: 'monospace' }}>
                          {rem.message}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="analysis-block" style={{ marginTop: '40px' }}>
        <h3>Transcript Snippet</h3>
        <div className="meeting-item" style={{ cursor: 'default', fontFamily: 'monospace', fontSize: '0.85rem' }}>
          {meeting.transcript.slice(0, 5).map((l: any, i: number) => (
            <div key={i}>[{l.timestamp}] {l.speaker}: {l.text}</div>
          ))}
          {meeting.transcript.length > 5 && <div>...</div>}
        </div>
      </div>
    </div>
  );
}
