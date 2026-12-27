import {useState} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signup, login } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
    const {loginUser} = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({username: '', email: '', password: '', fullName: ''});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await signup(form);
            //Auto login after signup   
            const res = await login(form.username, form.password);
            const {token, username} = res.data;
            loginUser(token, {username});
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className='page-center'>
            <div className='auth-card'>
                <h2>Create account 🚀</h2>
                <p className='subtitle'>Join us today</p>

                {error && <div className='alert alert-error'>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className='form-group'>
                        <label>Full Name</label>
                        <input 
                            className='form-control'
                            type='text'
                            placeholder='John Doe'
                            value={form.fullName}
                            onChange={(e) => setForm({...form, fullName: e.target.value})}
                        />
                    </div>
                    <div className='form-group'>
                        <label>Username</label>
                        <input 
                            className='form-control' 
                            type='text'
                            placeholder='john_doe'
                            value={form.username}
                            onChange={(e) => setForm({...form, username: e.target.value})}
                            required
                        />
                    </div>
                    <div className='form-group'>
                        <label>Email</label>
                        <input 
                            className='form-control'
                            type='email'
                            placeholder='john@example.com'
                            value={form.email}
                            onChange={(e) => setForm({...form, email: e.target.value})}
                            required
                        />
                    </div>
                    <div className='form-group'>
                        <label>Password</label>
                        <input 
                            className='form-control'
                            type='password'
                            placeholder='Min. 8 characters'
                            value={form.password}
                            onChange={(e) => setForm({...form, password: e.target.value})}
                            required
                        />
                    </div>
                    <button className='btn btn-primary' type='submit' disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <div className='divider' >or</div>

                <div className='auth-link'>
                    Already have an account? <Link to='/login'>Sign in</Link>
                </div>
            </div>            
        </div>
    );
}