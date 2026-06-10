import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import '../App.css'; // Import CSS

const allowedItems = new Set(['plastic', 'organic', 'paper', 'e-waste', 'general', 'glass']);

const getStatusEmoji = (status) => {
  if (!status) return '⚪';
  if (status === 'empty') return '🟢';
  if (status === 'half') return '🟡';
  if (status === 'full' || status === 'damaged') return '🔴';
  return '⚪';
};

const formatDistance = (distance) => {
  const metres = Number(distance);

  if (!Number.isFinite(metres)) {
    return 'Distance unavailable';
  }

  if (metres >= 1000) {
    return `${(metres / 1000).toFixed(1)}km`;
  }

  return `${Math.round(metres)}m`;
};

export default function BinsList() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const item = searchParams.get('item');
  const validItem = allowedItems.has(item);
  const [bins, setBins] = useState([]);
  const [loading, setLoading] = useState(validItem);
  const [error, setError] = useState(validItem ? '' : 'Choose a valid waste type first.');

  useEffect(() => {
    let active = true;

    if (!validItem) {
      Promise.resolve().then(() => {
        if (!active) return;
        setBins([]);
        setError('Choose a valid waste type first.');
        setLoading(false);
      });

      return () => {
        active = false;
      };
    }

    if (!navigator.geolocation) {
      Promise.resolve().then(() => {
        if (!active) return;
        setError('Geolocation is not supported by your browser.');
        setLoading(false);
      });

      return () => {
        active = false;
      };
    }

    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError('');

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          try {
            const res = await API.get('/bins/nearest', {
              params: { lat, lng, item }
            });

            if (!active) return;
            setBins(Array.isArray(res.data) ? res.data : []);
          } catch {
            if (!active) return;
            setError('Failed to fetch bins.');
          } finally {
            if (active) setLoading(false);
          }
        },
        () => {
          if (!active) return;
          setError('Location access denied. Please allow location to find bins.');
          setLoading(false);
        }
      );
    });

    return () => {
      active = false;
    };
  }, [item, validItem]);

  if (loading) return <div className="report-container"><h3>Finding nearest bins... 📍</h3></div>;

  return (
    <div>
      <div className="list-header">
        <button onClick={() => navigate('/')} className="btn-text">← Back</button>
        <h2>{validItem ? item : 'Waste'} Items</h2>
      </div>

      {error && <p className="error-text" style={{padding: '0 20px'}}>{error}</p>}

      {bins.length === 0 && !error ? (
        <p style={{ padding: '20px', color: 'var(--text-gray)' }}>No bins found for this category nearby.</p>
      ) : (
        <div>
          {bins.map((bin) => (
            <div 
              key={bin.id} 
              className="bin-card"
              onClick={() => navigate(`/report/${bin.id}`)}
            >
              <div className="bin-top-row">
                <h3 className="bin-title">
                  {getStatusEmoji(bin.last_status)} {bin.type} Bin
                </h3>
                <span className="bin-distance">{formatDistance(bin.distance_metres)}</span>
              </div>
              <p className="bin-landmark">📍 {bin.landmark}</p>
              <p className="bin-status">
                Last reported: {bin.last_status ? bin.last_status.charAt(0).toUpperCase() + bin.last_status.slice(1) : 'Unknown'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
