import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { AuthContext } from '../context/authContextCore';

export default function Leaderboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [leaders, setLeaders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.resolve().then(async () => {
      try {
        const res = await API.get('/users/leaderboard');

        if (!active) return;
        setLeaders(Array.isArray(res.data) ? res.data : []);
      } catch {
        if (!active) return;
        setError('Failed to load leaderboard.');
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <button onClick={() => navigate('/')} style={{ marginBottom: '20px', padding: '5px 10px', cursor: 'pointer' }}>
        ← Back
      </button>

      <h2>Your Points</h2>
      <div style={{ textAlign: 'center', backgroundColor: '#e8f5e9', padding: '20px', borderRadius: '10px', marginBottom: '30px' }}>
        <h1 style={{ margin: 0, fontSize: '40px' }}>🏆 {user?.points || 0}</h1>
        <p style={{ margin: '5px 0 0 0', color: '#555' }}>Total Points Earned</p>
      </div>

      <h2>Leaderboard</h2>
      {error && <p style={{ color: 'red', marginBottom: '10px' }}>{error}</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {leaders.map((leader, index) => (
          <div
            key={leader.email}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px',
              backgroundColor: leader.email === user?.email ? '#fff9c4' : '#fff',
              border: leader.email === user?.email ? '2px solid #ffeb3b' : '1px solid #ddd',
              borderRadius: '8px',
              color: '#1f2933',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <strong style={{ fontSize: '18px', width: '25px' }}>{index + 1}</strong>
              <span style={{ textTransform: 'capitalize' }}>
                {leader.email.split('@')[0]}
              </span>
            </div>
            <strong>{leader.points} pts</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
