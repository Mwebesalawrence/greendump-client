import { useCallback, useEffect, useState } from 'react';
import API from '../api/axios';

const inputStyle = {
  padding: '10px',
  fontSize: '16px',
  borderRadius: '5px',
  border: '1px solid #ccc',
};

const statusLabels = {
  empty: 'Empty',
  half: 'Half',
  full: 'Full',
  damaged: 'Damaged',
};

const statusColors = {
  empty: '#2e7d32',
  half: '#f9a825',
  full: '#d32f2f',
  damaged: '#616161',
};

const formatDateTime = (value) => {
  if (!value) return 'No reports yet';

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
};

export default function Admin() {
  const [bins, setBins] = useState([]);
  const [reports, setReports] = useState([]);
  const [reportSummary, setReportSummary] = useState(null);
  const [label, setLabel] = useState('');
  const [type, setType] = useState('general');
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchAdminData = useCallback(async () => {
    const [binsResult, reportsResult] = await Promise.allSettled([
      API.get('/admin/bins'),
      API.get('/admin/reports'),
    ]);

    if (binsResult.status === 'fulfilled') {
      const binsRes = binsResult.value;
      setBins(Array.isArray(binsRes.data) ? binsRes.data : []);
      setIsError(false);
      setMessage('');
    } else {
      setIsError(true);
      setMessage('Failed to fetch bins.');
    }

    if (reportsResult.status === 'fulfilled') {
      const reportsRes = reportsResult.value;
      setReports(Array.isArray(reportsRes.data?.reports) ? reportsRes.data.reports : []);
      setReportSummary(reportsRes.data?.summary || null);
    } else {
      setReports([]);
      setReportSummary(null);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchAdminData();
    });
  }, [fetchAdminData]);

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
        setMessage('GPS captured.');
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
      setMessage('Bin added successfully.');
      setLabel('');
      setType('general');
      setLandmark('');
      setLat('');
      setLng('');
      fetchAdminData();
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.error || 'Failed to add bin.');
    }
  };

  const handleDeleteBin = async (bin) => {
    const confirmed = window.confirm(`Delete "${bin.label}" and its report history?`);

    if (!confirmed) return;

    setDeletingId(bin.id);
    setMessage('');

    try {
      await API.delete(`/admin/bins/${bin.id}`);
      setIsError(false);
      setMessage('Bin deleted successfully.');
      fetchAdminData();
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.error || 'Failed to delete bin.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>Admin Dashboard</h2>

      {message && <p style={{ color: isError ? 'red' : 'green', fontWeight: 'bold', marginBottom: '15px' }}>{message}</p>}

      <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '10px', marginBottom: '20px', backgroundColor: '#fff' }}>
        <h3 style={{ marginTop: 0 }}>Reports Overview</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
          <SummaryTile label="Reports today" value={reportSummary?.total_24h || 0} />
          <SummaryTile label="Need action" value={reportSummary?.bins_needing_attention || 0} danger />
          <SummaryTile label="Full reports" value={reportSummary?.full_24h || 0} />
          <SummaryTile label="Damaged reports" value={reportSummary?.damaged_24h || 0} />
        </div>

        <h4 style={{ marginBottom: '10px' }}>Recent User Reports</h4>
        {reports.length === 0 ? (
          <p style={{ color: '#666' }}>No reports submitted yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {reports.slice(0, 8).map((report) => (
              <div key={report.id} style={{ border: '1px solid #eee', borderRadius: '8px', padding: '10px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', alignItems: 'center' }}>
                  <strong>{report.bin_label}</strong>
                  <StatusBadge status={report.status} />
                </div>
                <p style={{ margin: '5px 0', color: '#555', fontSize: '14px' }}>{report.landmark}</p>
                <p style={{ margin: 0, color: '#777', fontSize: '13px' }}>
                  {formatDateTime(report.reported_at)} by {report.reported_by?.split('@')[0] || 'user'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '10px', marginBottom: '30px' }}>
        <h3>Add New Bin</h3>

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
            Use My Current Location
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
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', alignItems: 'flex-start' }}>
              <div style={{ textAlign: 'left' }}>
                <strong>{bin.label}</strong> ({bin.type})
                <p style={{ margin: '5px 0', fontSize: '14px', color: '#555' }}>{bin.landmark}</p>
                <p style={{ margin: '5px 0', fontSize: '13px', color: '#777' }}>
                  Last report: {statusLabels[bin.last_status] || 'None'} - {formatDateTime(bin.last_reported)}
                </p>
                {(bin.full_reports_24h > 0 || bin.damaged_reports_24h > 0) && (
                  <p style={{ margin: 0, fontSize: '13px', color: '#d32f2f', fontWeight: 'bold' }}>
                    Attention: {bin.full_reports_24h} full, {bin.damaged_reports_24h} damaged in 24h
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleDeleteBin(bin)}
                disabled={deletingId === bin.id}
                style={{
                  padding: '8px 10px',
                  backgroundColor: '#d32f2f',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: deletingId === bin.id ? 'not-allowed' : 'pointer',
                  opacity: deletingId === bin.id ? 0.7 : 1,
                }}
              >
                {deletingId === bin.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SummaryTile({ label, value, danger = false }) {
  return (
    <div style={{ border: '1px solid #eee', borderRadius: '8px', padding: '12px', backgroundColor: danger ? '#ffebee' : '#f8f9fa' }}>
      <strong style={{ display: 'block', fontSize: '24px', color: danger ? '#d32f2f' : '#17633A' }}>{value}</strong>
      <span style={{ color: '#555', fontSize: '13px' }}>{label}</span>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      style={{
        backgroundColor: statusColors[status] || '#777',
        color: 'white',
        borderRadius: '999px',
        padding: '3px 8px',
        fontSize: '12px',
        fontWeight: 'bold',
        textTransform: 'capitalize',
      }}
    >
      {statusLabels[status] || status || 'Unknown'}
    </span>
  );
}
