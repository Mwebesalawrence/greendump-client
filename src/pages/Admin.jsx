import { useCallback, useEffect, useState } from 'react';
import API from '../api/axios';

const inputStyle = {
  padding: '10px',
  fontSize: '16px',
  borderRadius: '5px',
  border: '1px solid #ccc',
};

export default function Admin() {
  const [bins, setBins] = useState([]);
  const [label, setLabel] = useState('');
  const [type, setType] = useState('general');
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const fetchBins = useCallback(async () => {
    try {
      const res = await API.get('/admin/bins');
      setBins(Array.isArray(res.data) ? res.data : []);
    } catch {
      setIsError(true);
      setMessage('Failed to fetch bins.');
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchBins();
    });
  }, [fetchBins]);

  const getGPS = () => {
    if (!navigator.geolocation) {
      setIsError(true);
      setMessage('Geolocation is not supported.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude.toFixed(8));
        setLng(position.coords.longitude.toFixed(8));
        setIsError(false);
        setMessage('GPS captured! 📍');
      },
      () => {
        setIsError(true);
        setMessage('Location access denied.');
      }
    );
  };

  const handleAddBin = async (e) => {
    e.preventDefault();

    try {
      await API.post('/admin/bins', {
        label,
        type,
        landmark,
        latitude: lat,
        longitude: lng,
      });

      setIsError(false);
      setMessage('Bin added successfully! ✅');
      setLabel('');
      setType('general');
      setLandmark('');
      setLat('');
      setLng('');
      fetchBins();
    } catch {
      setIsError(true);
      setMessage('Failed to add bin.');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>Admin Dashboard 🛠️</h2>

      <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '10px', marginBottom: '30px' }}>
        <h3>Add New Bin</h3>
        {message && <p style={{ color: isError ? 'red' : 'green', fontWeight: 'bold' }}>{message}</p>}

        <form onSubmit={handleAddBin} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input required placeholder="Bin Label (e.g. Canteen Plastic)" value={label} onChange={(e) => setLabel(e.target.value)} style={inputStyle} />

          <select value={type} onChange={(e) => setType(e.target.value)} style={inputStyle}>
            <option value="general">General</option>
            <option value="plastic">Plastic</option>
            <option value="paper">Paper</option>
            <option value="organic">Organic</option>
            <option value="e-waste">E-Waste</option>
            <option value="glass">Glass</option>
          </select>

          <input required placeholder="Landmark (e.g. Near the library door)" value={landmark} onChange={(e) => setLandmark(e.target.value)} style={inputStyle} />

          <div style={{ display: 'flex', gap: '10px' }}>
            <input placeholder="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} required style={inputStyle} />
            <input placeholder="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} required style={inputStyle} />
          </div>

          <button type="button" onClick={getGPS} style={{ padding: '10px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
            📍 Use My Current Location
          </button>

          <button type="submit" style={{ padding: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
            Add Bin
          </button>
        </form>
      </div>

      <h3>Current Bins on Campus</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {bins.map((bin) => (
          <div key={bin.id} style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '8px', backgroundColor: '#fafafa' }}>
            <strong>{bin.label}</strong> ({bin.type})
            <p style={{ margin: '5px 0', fontSize: '14px', color: '#555' }}>📍 {bin.landmark}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
