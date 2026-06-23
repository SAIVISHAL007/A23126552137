import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Log } from 'middleware';

export default function AllNotificationsPage() {
  const [allData, setAllData] = useState([]);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [readIds, setReadIds] = useState(new Set());
  const limit = 10;

  useEffect(() => {
    setReadIds(new Set(JSON.parse(localStorage.getItem('read_notifications') || '[]')));
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const authRes = await axios.post('/evaluation-service/auth', {
        email: 'chellurisaivishal.23.csm@anits.edu.in',
        name: 'chelluri sai vishal',
        rollNo: 'a23126552137',
        accessCode: 'MTqxar',
        clientID: 'c02e38bb-9038-4d56-9390-f416a0777019',
        clientSecret: 'GVjjkjrjDVhMEDXJ'
      });
      const token = authRes.data.access_token;
      if (!token) throw new Error("Auth Failed. Server returned: " + JSON.stringify(authRes.data));

      // Client side pagination is safer to avoid server side CORS crashes on strict query endpoints
      const res = await axios.get('/evaluation-service/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      let items = res.data.notifications || res.data;
      if (Array.isArray(items)) {
        setAllData(items);
      } else {
        setAllData([]);
      }
      Log('frontend', 'info', 'page', `fetched all data successfully`);
    } catch (err) {
      Log('frontend', 'error', 'api', err.message);
      setError(err.message);
    }
  };

  const handleRead = (id) => {
    const newReads = new Set(readIds);
    newReads.add(id);
    setReadIds(newReads);
    localStorage.setItem('read_notifications', JSON.stringify([...newReads]));
    Log('frontend', 'info', 'action', `Marked ${id} as read`);
  };

  const displayData = allData.slice((page - 1) * limit, page * limit);
  const maxPage = Math.ceil(allData.length / limit) || 1;

  return (
    <div>
      <h3>All Inbox</h3>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      
      {allData.length === 0 && !error ? <p>Loading...</p> : (
        <>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {displayData.map((item) => {
              const isRead = readIds.has(item.ID);
              return (
                <li 
                  key={item.ID} 
                  onClick={() => handleRead(item.ID)}
                  style={{ 
                    border: '1px solid #eee', 
                    padding: '15px', 
                    marginBottom: '10px', 
                    borderRadius: '5px',
                    cursor: 'pointer',
                    backgroundColor: isRead ? '#f9f9f9' : '#ffffff',
                    opacity: isRead ? 0.6 : 1
                  }}
                >
                  <strong>[{item.Type}]</strong> {item.Message}
                  {isRead && <span style={{ color: '#28a745', marginLeft: '10px', fontSize: '12px', fontWeight: 'bold' }}>✓ Read</span>}
                  <div style={{ color: '#666', fontSize: '12px', marginTop: '5px' }}>
                    ID: {item.ID} | {new Date(item.Timestamp).toLocaleString()}
                  </div>
                </li>
              );
            })}
          </ul>
          
          <div style={{ display: 'flex', gap: '15px', marginTop: '20px', alignItems: 'center', justifyContent: 'center' }}>
            <button 
              disabled={page === 1} 
              onClick={() => setPage(p => p - 1)}
              style={{ padding: '8px 16px', cursor: page === 1 ? 'not-allowed' : 'pointer' }}
            >
              Previous
            </button>
            <span style={{ fontWeight: 'bold' }}>Page {page} of {maxPage}</span>
            <button 
              disabled={page === maxPage} 
              onClick={() => setPage(p => p + 1)}
              style={{ padding: '8px 16px', cursor: page === maxPage ? 'not-allowed' : 'pointer' }}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
