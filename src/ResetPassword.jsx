
import { useState } from 'react';
import { supabase } from './lib/supabase';
import { useNavigate } from 'react-router-dom';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    const { data: sessionData } = await supabase.auth.getSession();

    if (!sessionData.session) {
      setError('Reset link is invalid or expired. Please request a new one.');
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage('Password updated successfully! You can now log in.');
    }

    setLoading(false);
  }

  return (
    <div className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <h1>Reset Password</h1>
        <p>Shree Basaveshwar Agro Agencies</p>

        <label>New Password</label>
        <input
          type="password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your new password"
          required
        />

        {error && <p className="login-error">{error}</p>}
        {message && <p className="login-success">{message}</p>}

        {message ? (
          <button type="button" onClick={() => navigate('/admin-login')}>
            Go to Admin Login
          </button>
        ) : (
          <button type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        )}
      </form>
    </div>
  );
}
