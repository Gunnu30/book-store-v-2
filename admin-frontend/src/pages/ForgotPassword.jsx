import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/auth.css';

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const onSubmitHandle = async (e) => {
    e.preventDefault();
    const email = e.target.email.value.trim();
    if (!email) return;

    setLoading(true);
    setMessage("");
    setIsError(false);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/forgot-password`, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setIsError(true);
        setMessage(data.message || "Could not send reset link.");
      } else {
        setMessage(data.message || "Reset link sent to your email.");
      }
    } catch {
      setIsError(true);
      setMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-main-container">
      <div className="register-card" style={{ maxWidth: '450px' }}>
        <h2 className="form-title">Forgot Password</h2>
        <form onSubmit={onSubmitHandle} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label htmlFor="email">Admin Email Address</label>
            <input type="email" id="email" name="email" placeholder="Email Address" required />
          </div>

          <button type="submit" disabled={loading}>{loading ? "Sending..." : "Send Reset Link"}</button>
        </form>

        {message && (
          <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', color: isError ? '#ff6b6b' : '#4ade80' }}>
            {message}
          </p>
        )}

        <p style={{ color: '#fff', textAlign: 'center', fontSize: '0.9rem', marginTop: '0.75rem' }}>
          <Link to="/admin/login" className="login-link">Back to Login</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
