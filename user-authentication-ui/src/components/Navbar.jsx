import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
    const {user, logoutUser} = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logoutUser();
        navigate('/login');
    }
    return (
        <nav className='navbar'>
            <Link to="/" className='navbar-brand'>🛠️  Admin Panel</Link>
            <div className='navbar-nav'>
                {user ? (
                    <>
                        <Link to="/users" className="btn btn-ghost btn-sm">Users</Link>
                        <Link to="/posts" className="btn btn-ghost btn-sm">Posts</Link>
                        <div className="navbar-user">
                            <div className='avatar'>{user.username?.[0]?.toUpperCase()}</div>
                            <span>{user.username}</span>
                        </div>
                        <Link to='/profile' className='btn btn-ghost btn-sm'>Profile</Link>
                        <button className='btn btn-outline btn-sm' onClick={handleLogout}>Logout</button>
                    </>
                ) : (
                    <>
                    <Link to="/login" className='btn btn-ghost btn-sm'>Login</Link>
                    <Link to="/signup" className='btn btn-outline btn-sm'>Sign Up</Link>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;