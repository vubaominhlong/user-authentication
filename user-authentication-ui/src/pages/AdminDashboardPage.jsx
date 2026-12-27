import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboardPage() {
    const {user} = useAuth();

    return (
        <div className="container">
            <h2 style={{marginBottom: '0.5rem'}}>📊 Admin Dashboard</h2>
            <p style = {{color: 'var(--text-muted)', marginBottom: '1.5rem'}}>
                Welcome, <strong>{user?.username}</strong>. Choose a section to manage data
            </p>

            <div className="posts-grid">
                <div className="post-card">
                    <h3 style={{marginBottom: '0.75rem'}}>👤👤 Users</h3>
                    <p style={{color: 'var(--text-muted)', marginBottom: '1rem'}}>
                        View user account and basic profile details.
                    </p>
                    <Link to="/users" className="btn btn-outline">Go to Users</Link>
                </div>

                <div className="post-card">
                    <h3 style={{marginBottom: '0.75rem'}}>📋 Posts</h3>
                    <p style={{color: 'var(--text-muted)', marginBottom: '1rem'}}>
                        Browse posts, search, and manage content.
                    </p>
                    <Link to="/posts" className="btn btn-outline">Go to Posts</Link>
                </div>
            </div>
        </div>
    )
}