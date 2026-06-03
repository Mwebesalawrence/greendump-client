import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/authContextCore';

const wasteTypes = [
  { icon: '🧴', label: 'Plastic', value: 'plastic', bg: '#E8F3FF', border: '#B9D9F8', hover: '#D9ECFF' },
  { icon: '🍌', label: 'Organic', value: 'organic', bg: '#EAF7E8', border: '#BFE3B8', hover: '#DDF1DA' },
  { icon: '📄', label: 'Paper', value: 'paper', bg: '#FFF7E6', border: '#F2D99B', hover: '#FFF0CC' },
  { icon: '🔋', label: 'E-waste', value: 'e-waste', bg: '#F0ECFF', border: '#CDC1F7', hover: '#E5DDFF' },
  { icon: '🗑️', label: 'General', value: 'general', bg: '#F4F5F7', border: '#D8DCE2', hover: '#EAEDF2' },
  { icon: '🍶', label: 'Glass', value: 'glass', bg: '#E6F7F4', border: '#AEE2DA', hover: '#D8F1ED' },
];

export default function ItemSelect() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  const handleSelect = (type) => {
    navigate(`/bins?item=${encodeURIComponent(type)}`);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
        <h2>Green Dump 🗑️</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button onClick={() => navigate('/leaderboard')} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#FFD700', border: 'none', borderRadius: '5px' }}>
            🏆 Points
          </button>
          {isAdmin && (
            <Link to="/admin" style={{ textDecoration: 'none', color: '#17633A', fontSize: '14px', fontWeight: 'bold' }}>
              Admin
            </Link>
          )}
          <button onClick={logout} style={{ padding: '5px 10px', cursor: 'pointer' }}>Logout</button>
        </div>
      </div>

      <h3>Hey {user?.email?.split('@')[0] || 'there'} 👋</h3>
      <h4>What are you throwing?</h4>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '20px' }}>
        {wasteTypes.map((item) => (
          <button
            key={item.value}
            onClick={() => handleSelect(item.value)}
            style={{
              padding: '20px',
              fontSize: '18px',
              backgroundColor: item.bg,
              border: `1px solid ${item.border}`,
              borderRadius: '10px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              color: '#1f2933',
              cursor: 'pointer',
              transition: 'background-color 0.2s, box-shadow 0.2s, transform 0.2s',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = item.hover;
              e.currentTarget.style.boxShadow = '0 6px 14px rgba(0,0,0,0.1)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = item.bg;
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <span style={{ display: 'block', fontSize: '24px', marginBottom: '6px' }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
