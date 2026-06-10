import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/authContextCore';

export default function Login() {
  const { login, register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [institutionId, setInstitutionId] = useState(1);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await register(email, password, institutionId);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || err.message || 'Something went wrong');
    }
  };

  return (
    <div className="auth-container">
      <h2>Green Dump 🌿</h2>
      <h3>{isRegister ? 'Create Account' : 'Welcome Back'}</h3>

      {error && <p className="error-text">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            type="email"
            placeholder="Email (e.g. shafic@isbat.ac.ug)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="form-input"
          />
        </div>
        
        <div className="form-group">
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="form-input"
          />
        </div>

        {isRegister && (
          <div className="form-group">
            <select
              value={institutionId}
              onChange={(e) => setInstitutionId(Number(e.target.value))}
              required
              className="form-select"
            >
              <option value={1}>ISBAT</option>
              <option value={2}>Kyambogo University</option>
              <option value={3}>Makerere University</option>
            </select>
          </div>
        )}

        <button type="submit" className="btn-primary">
          {isRegister ? 'Register' : 'Login'}
        </button>
      </form>

      <p onClick={() => setIsRegister(!isRegister)} className="toggle-text">
        {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
      </p>
    </div>
  );
}
