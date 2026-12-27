import { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import "../styles/auth.css";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    if (!token) {
      setIsError(true);
      setMessage("Missing reset token. Please use the link from your email.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setIsError(true);
      setMessage("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setIsError(true);
        setMessage(data.message || "Reset failed");
        return;
      }

      setMessage(data.message || "Password reset successful! Redirecting...");
      setTimeout(() => {
        navigate("/admin/login");
      }, 2000);
    } catch {
      setIsError(true);
      setMessage("Error resetting password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-main-container">
      <div className="register-card" style={{ maxWidth: '450px' }}>
        <h2 className="form-title">Reset Password</h2>
        {!token ? (
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "#ff6b6b" }}>Invalid or missing password reset token.</p>
            <Link to="/admin/forgot-password" className="login-link">Request a new link</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className="form-group">
              <label htmlFor="password">New Password</label>
              <input
                type="password"
                id="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="confirm-password">Confirm Password</label>
              <input
                type="password"
                id="confirm-password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loading}>{loading ? "Updating..." : "Reset Password"}</button>
          </form>
        )}
        {message && (
          <p style={{ textAlign: "center", marginTop: "1rem", color: isError ? "#ff6b6b" : "#4ade80" }}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
