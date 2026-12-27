import '../styles/auth.css';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/userSlice';

const LoginAdmin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const apiUrl = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleForgotPassword = () => {
    navigate('/admin/forgot-password');
  };

  const onSubmitLogin = async (e) => {
    e.preventDefault();
    setError("");

    const email = e.target.email.value.trim();
    const password = e.target.password.value;

    if (!email || !password) {
      setError("All fields are required!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to login');
      }

      if (data.role !== 'admin') {
        throw new Error('Access denied: Admin privileges required.');
      }

      dispatch(setUser({ userId: data.id, username: data.username, role: data.role }));
      navigate("/admin/dashboard");
    } catch (err) {
      console.error('Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-main-container">
      <div className="register-card" style={{ maxWidth: '450px' }}>
        <h2 className="form-title">Admin Portal</h2>

        {error && <p style={{ color: '#ff6b6b', textAlign: 'center', fontSize: '0.9rem' }}>{error}</p>}

        <form onSubmit={onSubmitLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input type="email" id="email" name="email" placeholder="Email Address" required />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              placeholder="Password"
              required
            />
            <span
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"} Password
            </span>
          </div>

          <button type="submit" disabled={loading}>{loading ? "Loading..." : "Login"}</button>
        </form>

        <button
          type="button"
          onClick={handleForgotPassword}
          className='text-sm'
          style={{ boxShadow: 'none', fontSize: '12px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
        >
          <span style={{ color: '#ff6b6b' }}>Forgot Password?</span>
        </button>
      </div>
    </div>
  );
};

export default LoginAdmin;
