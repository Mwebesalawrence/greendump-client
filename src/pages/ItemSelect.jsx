import { useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/authContextCore';

const wasteTypes = [
  { label: '🧴', name: 'Plastic', value: 'plastic' },
  { label: '🍌', name: 'Organic', value: 'organic' },
  { label: '📄', name: 'Paper', value: 'paper' },
  { label: '🔋', name: 'E-waste', value: 'e-waste' },
  { label: '🗑️', name: 'General', value: 'general' },
  { label: '🍶', name: 'Glass', value: 'glass' },
];

export default function ItemSelect() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  const handleSelect = (type) => {
    navigate(`/bins?item=${type}`);
  };

  return (
    <div>
      <div className="header">
        <h2>Green Dump</h2>
        <div className="header-buttons">
          {isAdmin && <Link to="/admin" className="btn-text">Admin</Link>}
          <button onClick={() => navigate('/leaderboard')} className="btn-text">🏆 Points</button>
          <button onClick={logout} className="btn-text">Logout</button>
        </div>
      </div>
      
      <div className="home-greeting">
        <h3>Hey {user?.email?.split('@')[0] || 'there'} 👋</h3>
        <p style={{ color: 'var(--text-gray)', marginTop: 0 }}>What are you throwing?</p>
      </div>

      <div className="waste-grid">
        {wasteTypes.map((item) => (
          <button
            key={item.value}
            onClick={() => handleSelect(item.value)}
            className="waste-button"
          >
            <span>{item.label}</span>
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}
