import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../api/axios';

const allowedStatuses = new Set(['empty', 'half', 'full', 'damaged']);

export default function ReportStatus() {
  const { binId } = useParams();
  const navigate = useNavigate();
  const parsedBinId = Number(binId);
  const hasValidBinId = Number.isInteger(parsedBinId) && parsedBinId > 0;
  const [reporting, setReporting] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleReport = async (status) => {
    if (!hasValidBinId || !allowedStatuses.has(status)) {
      setIsError(true);
      setMessage('Invalid report details.');
      return;
    }

    setReporting(true);
    setIsError(false);

    try {
      const res = await API.post('/bins/report', {
        bin_id: parsedBinId,
        status,
      });

      setMessage(`Report submitted. Total: ${res.data.total_points} points`);
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.error || err.message || 'Failed to submit report.');
      setReporting(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto', textAlign: 'center' }}>
      <button onClick={() => navigate('/')} style={{ marginBottom: '30px', padding: '5px 10px', cursor: 'pointer' }}>
        ← Home
      </button>

      <h2>At the Bin 🗑️</h2>

      {!hasValidBinId ? (
        <p style={{ color: 'red' }}>Invalid bin selected.</p>
      ) : message ? (
        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: isError ? '#ffebee' : '#e8f5e9', borderRadius: '10px' }}>
          <h3>{message}</h3>
        </div>
      ) : (
        <div style={{ marginTop: '30px' }}>
          <p style={{ fontSize: '18px' }}>How full is this bin now?</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '20px' }}>
            <button
              onClick={() => handleReport('empty')}
              disabled={reporting}
              style={buttonStyle('#4CAF50')}
            >
              Empty 🟢
            </button>
            <button
              onClick={() => handleReport('half')}
              disabled={reporting}
              style={buttonStyle('#FFC107')}
            >
              Half 🟡
            </button>
            <button
              onClick={() => handleReport('full')}
              disabled={reporting}
              style={buttonStyle('#F44336')}
            >
              Full 🔴
            </button>
            <button
              onClick={() => handleReport('damaged')}
              disabled={reporting}
              style={buttonStyle('#9E9E9E')}
            >
              Damaged ⚠️
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const buttonStyle = (bgColor) => ({
  padding: '15px',
  fontSize: '18px',
  backgroundColor: bgColor,
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  cursor: 'pointer',
  fontWeight: 'bold',
});
