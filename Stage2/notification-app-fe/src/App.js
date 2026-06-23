import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import AllNotificationsPage from './pages/AllNotificationsPage';
import PriorityInboxPage from './pages/PriorityInboxPage';
import { configureLogger, Log } from 'middleware';

configureLogger({
  email: 'chellurisaivishal.23.csm@anits.edu.in',
  name: 'chelluri sai vishal',
  rollNo: 'a23126552137',
  accessCode: 'MTqxar',
  clientID: 'c02e38bb-9038-4d56-9390-f416a0777019',
  clientSecret: 'GVjjkjrjDVhMEDXJ',
  baseUrl: '/evaluation-service'
});

export default function App() {
  useEffect(() => {
    Log('frontend', 'info', 'component', 'app init');
  }, []);

  return (
    <BrowserRouter>
      <div style={{ fontFamily: 'sans-serif', margin: '0 auto', maxWidth: '800px', padding: '20px' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #ccc', paddingBottom: '10px', marginBottom: '20px' }}>
          <h2>Campus Notifications</h2>
          <nav style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <Link to="/">All Notifications</Link>
            <Link to="/priority">Priority Inbox</Link>
          </nav>
        </header>

        <main>
          <Routes>
            <Route path="/" element={<AllNotificationsPage />} />
            <Route path="/priority" element={<PriorityInboxPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
