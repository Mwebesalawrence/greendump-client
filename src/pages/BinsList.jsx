import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import API from '../api/axios';

const allowedItems = new Set(['plastic', 'organic', 'paper', 'e-waste', 'general', 'glass']);

const getStatusLabel = (status) => {
  if (status === 'empty') return 'Empty';
  if (status === 'half') return 'Half';
  if (status === 'full') return 'Full';
  if (status === 'damaged') return 'Damaged';
  return 'Unknown';
};

const getStatusIcon = (status) => {
  if (status === 'empty') return '🟢';
  if (status === 'half') return '🟡';
  if (status === 'full') return '🔴';
  if (status === 'damaged') return '⚠️';
  return '⚪';
};

const formatDistance = (distance) => {
  const metres = Number(distance);

  if (!Number.isFinite(metres)) {
    return 'Distance unavailable';
  }

  if (metres >= 1000) {
    return `${(metres / 1000).toFixed(1)}km away`;
  }

  return `${Math.round(metres)}m away`;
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
        setLoading(false);
        setError('Choose a valid waste type first.');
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
              params: { lat, lng, item },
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

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Finding nearest bins... 📍</div>;
  }

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <button onClick={() => navigate('/')} style={{ marginBottom: '20px', padding: '5px 10px', cursor: 'pointer' }}>
        ← Back
      </button>

      <h2 style={{ textTransform: 'capitalize' }}>{validItem ? item : 'Waste'} Items</h2>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {bins.length === 0 && !error ? (
        <p>No bins found for this category nearby.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {bins.map((bin) => (
            <button
              key={bin.id}
              onClick={() => navigate(`/report/${bin.id}`)}
              style={{
                textAlign: 'left',
                border: '1px solid #D8DCE2',
                borderRadius: '10px',
                padding: '15px',
                backgroundColor: '#fff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                color: '#1f2933',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, textTransform: 'capitalize', flex: '1 1 150px' }}>
                  {getStatusIcon(bin.last_status)} {bin.type} Bin
                </h3>
                <strong
                  style={{
                    flex: '0 0 auto',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    backgroundColor: '#EAF7E8',
                    border: '1px solid #BFE3B8',
                    color: '#17633A',
                    fontSize: '14px',
                    lineHeight: '20px',
                  }}
                >
                  📍 {formatDistance(bin.distance_metres)}
                </strong>
              </div>
              <p style={{ margin: '8px 0 5px', color: '#555' }}>📌 {bin.landmark}</p>
              <p style={{ margin: 0, fontSize: '14px', color: '#777' }}>
                Last reported: {getStatusLabel(bin.last_status)}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
