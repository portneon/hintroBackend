import { useState, useEffect } from 'react';
import CreateMeeting from './CreateMeeting';
import MeetingDetail from './MeetingDetail';

interface DashboardProps {
  token: string;
  notify: (msg: string, type?: 'success' | 'error') => void;
  onLogout: () => void;
}

export default function Dashboard({ token, notify, onLogout }: DashboardProps) {
  const [meetings, setMeetings] = useState<any[]>([]);
  const [view, setView] = useState<'placeholder' | 'create' | 'detail'>('placeholder');
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);

  const fetchMeetings = async () => {
    try {
      const res = await fetch('/api/meetings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) onLogout();
        throw new Error(data.error?.message || 'Failed to fetch meetings');
      }
      setMeetings(data.data.meetings);
    } catch (err: any) {
      notify(err.message, 'error');
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, [token]);

  const handleSelectMeeting = (id: string) => {
    setSelectedMeetingId(id);
    setView('detail');
  };

  const handleCreated = (id: string) => {
    fetchMeetings();
    handleSelectMeeting(id);
  };

  return (
    <div className="dashboard-grid">
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="section-title">
          Meetings
          <button 
            className="primary" 
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem' }}
            onClick={() => setView('create')}
          >
            + New
          </button>
        </div>
        <div className="meeting-list">
          {meetings.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginTop: '20px' }}>
              No meetings found.
            </div>
          ) : (
            meetings.map(m => (
              <div 
                key={m.id} 
                className={`meeting-item ${selectedMeetingId === m.id && view === 'detail' ? 'active' : ''}`}
                onClick={() => handleSelectMeeting(m.id)}
              >
                <div className="meeting-title">{m.title}</div>
                <div className="meeting-date">{new Date(m.meetingDate).toLocaleDateString()}</div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="glass-panel">
        {view === 'placeholder' && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '100px' }}>
            Select a meeting to view details, or create a new one.
          </div>
        )}
        
        {view === 'create' && (
          <CreateMeeting token={token} notify={notify} onCreated={handleCreated} />
        )}
        
        {view === 'detail' && selectedMeetingId && (
          <MeetingDetail 
            token={token} 
            notify={notify} 
            meetingId={selectedMeetingId} 
            onLogout={onLogout}
          />
        )}
      </div>
    </div>
  );
}
