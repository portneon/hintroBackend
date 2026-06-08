import { useState, useEffect } from 'react';
import './App.css';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('hintro_token'));
  const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (token) {
      localStorage.setItem('hintro_token', token);
    } else {
      localStorage.removeItem('hintro_token');
    }
  }, [token]);

  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleLogout = () => {
    setToken(null);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="header-title text-gradient">Hintro UI</h1>
        {token && (
          <div>
            <button className="secondary" onClick={handleLogout} style={{ width: 'auto', padding: '6px 12px' }}>
              Logout
            </button>
          </div>
        )}
      </header>

      <main className="main-content">
        {!token ? (
          <Auth setToken={setToken} notify={notify} />
        ) : (
          <Dashboard token={token} notify={notify} onLogout={handleLogout} />
        )}
      </main>

      {notification && (
        <div className={`notification show ${notification.type}`}>
          {notification.msg}
        </div>
      )}
    </div>
  );
}

export default App;
