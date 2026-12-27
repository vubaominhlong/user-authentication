import { useState } from "react";
import {Link, useNavigate} from "react-router-dom"
import {login} from '../api/endpoints'
import {useAuth} from '../context/AuthContext'

export default function LoginPage() {
    const {loginUser} = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({username: '', password: ''});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await login(form.username, form.password);
            const {token, username} = res.data;
            loginUser(token, {username});
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid username or password');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="page-center">
            <div className="auth-card">
                <h2>Welcome back 👋</h2>
                <p className="subtitle">Sign in to your account</p>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Username</label>
                        <input 
                            className="form-control"
                            type="text"
                            placeholder="Enter username"
                            value={form.username}
                            onChange={(e) => setForm({...form, username: e.target.value})}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input 
                            className="form-control"
                            type="password"
                            placeholder="Enter password"
                            value={form.password}
                            onChange={(e) => setForm({...form, password: e.target.value})}
                            required
                        />
                    </div>
                    <button className="btn btn-primary" type="submit" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="divider">or</div>
                <div className="auth-link">
                    Don't have an account? <Link to="/signup">Sign up</Link>
                </div>

                <div className="auth-link" style={{marginTop: '0.5rem'}}>
                    <span style={{fontSize: '0.8rem', color: '#94a3b8'}}>
                        Demo: <strong>admin</strong> / <strong>Password123</strong>
                    </span>
                </div>
            </div>
        </div>
    );
}