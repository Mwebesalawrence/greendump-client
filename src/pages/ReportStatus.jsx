import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import '../App.css'; // Import CSS

export default function ReportStatus() {
  const { binId } = useParams();
  const navigate = useNavigate();
  const parsedBinId = Number(binId);
  const hasValidBinId = Number.isInteger(parsedBinId) && parsedBinId > 0;
  const [reporting, setReporting] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(!hasValidBinId);

  const handleReport = async (status) => {
    if (!hasValidBinId) {
      setIsError(true);
      setMessage('Invalid bin selected.');
      return;
    }

    setReporting(true);
    setIsError(false);
    setMessage('');

    try {
      const res = await API.post('/bins/report', { 
        bin_id: parsedBinId, 
        status: status 
      });
      
      setMessage(`You disposed correctly! ✅ +10 points earned. Total: ${res.data.total_points} points`);
    } catch {
      setIsError(true);
      setMessage('Failed to submit report. Try again.');
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="report-container">
      <button onClick={() => navigate('/')} className="btn-text" style={{ position: 'absolute', top: '20px', left: '20px' }}>
        ← Home
      </button>

      {!hasValidBinId ? (
        <div style={{ marginTop: '40px' }}>
          <div className="message-card error-card">
            <h3>Invalid bin selected.</h3>
          </div>
          <button onClick={() => navigate('/')} className="btn-primary" style={{ marginTop: '20px' }}>
            Choose a Bin
          </button>
        </div>
      ) : message ? (
        <div style={{ marginTop: '40px' }}>
          <div className={isError ? 'message-card error-card' : 'message-card success-card'}>
            <h3>{message}</h3>
          </div>
          <button onClick={() => navigate('/')} className="btn-primary" style={{ marginTop: '20px' }}>
            {isError ? 'Back Home' : 'Done'}
          </button>
        </div>
      ) : (
        <div style={{ marginTop: '40px' }}>
          <h2>At the Bin 🗑️</h2>
          <p style={{ fontSize: '18px', color: 'var(--text-gray)' }}>How full is this bin now?</p>
          
          <div className="status-grid">
            <button 
              onClick={() => handleReport('empty')} 
              disabled={reporting}
              className="status-btn"
              style={{ backgroundColor: '#4CAF50' }} // Green
            >
              Empty 🟢
            </button>
            <button 
              onClick={() => handleReport('half')} 
              disabled={reporting}
              className="status-btn"
              style={{ backgroundColor: '#FFC107' }} // Yellow
            >
              Half 🟡
            </button>
            <button 
              onClick={() => handleReport('full')} 
              disabled={reporting}
              className="status-btn"
              style={{ backgroundColor: '#F44336' }} // Red
            >
              Full 🔴
            </button>
            <button 
              onClick={() => handleReport('damaged')} 
              disabled={reporting}
              className="status-btn"
              style={{ backgroundColor: '#9E9E9E' }} // Gray
            >
              Damaged ⚠️
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
