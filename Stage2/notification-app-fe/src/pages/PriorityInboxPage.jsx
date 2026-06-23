import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Log } from 'middleware';

const getWeight = (type) => {
  const t = type.toLowerCase();
  if (t === 'placement') return 3;
  if (t === 'result') return 2;
  if (t === 'event') return 1;
  return 0;
};

export default function PriorityInboxPage() {
  const [data, setData] = useState([]);
  const [topN, setTopN] = useState(10);
  const [filterType, setFilterType] = useState('All');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPriority();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topN, filterType]);

  const fetchPriority = async () => {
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

      const res = await axios.get('/evaluation-service/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      let items = res.data.notifications || res.data;
      if (!Array.isArray(items)) items = [];
      
      // Filter type if selected
      if (filterType !== 'All') {
        items = items.filter(i => i.Type === filterType);
      }
      
      // Sort logic
      items.sort((a, b) => {
        const wA = getWeight(a.Type);
        const wB = getWeight(b.Type);
        if (wA !== wB) return wB - wA;
        return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
      });

      setData(items.slice(0, topN));
    } catch (err) {
      Log('frontend', 'error', 'api', err.message);
      setError(err.message);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>Priority Inbox</h3>
        
        <div>
          <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ marginRight: '10px' }}>
            <option value="All">All</option>
            <option value="Placement">Placement</option>
            <option value="Result">Result</option>
            <option value="Event">Event</option>
          </select>

          <select value={topN} onChange={e => setTopN(Number(e.target.value))}>
            <option value={5}>Top 5</option>
            <option value={10}>Top 10</option>
            <option value={15}>Top 15</option>
          </select>
        </div>
      </div>

      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {data.map((item) => (
          <li key={item.ID} style={{ border: '1px solid #eee', padding: '15px', marginBottom: '10px', borderRadius: '5px', backgroundColor: '#fdfdfd' }}>
            <strong>[{item.Type}]</strong> {item.Message}
            <div style={{ color: '#666', fontSize: '12px', marginTop: '5px' }}>
              ID: {item.ID} | Weight: {getWeight(item.Type)} | {new Date(item.Timestamp).toLocaleString()}
            </div>
          </li>
        ))}
        {data.length === 0 && !error && <p>No notifications found.</p>}
      </ul>
    </div>
  );
}
