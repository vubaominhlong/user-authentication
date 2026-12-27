import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMe, updateUser, getPostsByAuthor } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";
import { updatePost, deletePost } from "../api/endpoints";

export default function ProfilePage() {
    const {user, loginUser, logoutUser} = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({email: '', fullName: ''});
    const [msg, setMsg] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        getMe()
        .then((res) => {
            setProfile(res.data);
            setForm({email: res.data.email, fullName: res.data.fullName || ''});
            return getPostsByAuthor(res.data.id);
        })
        .then((res) => setPosts(res.data))
        .catch(() => setError('Failed to load profile'))
        .finally(() => setLoading(false));
    },[]);

    const handleSave = async (e) => {
        e.preventDefault();
        setError('');
        setMsg('');
        try {
            const res = await updateUser(profile.id, form);
            setProfile(res.data);
            loginUser(localStorage.getItem('token'), {...user, ...res.data})
            setEditing(false);
            setMsg('Profile updated!');
        } catch (err) {
            setError(err.response?.data?.message || 'Update failed');
        }
    }

    const handleEditPost = async (post) => {
        // Navigate to home and open edit there for simplicity
        navigate('/', {state: {editPost: post}})
    }

    const handleDeletePost = async (id) => {
        if(!window.confirm('Delete this post?')) {
            return ;
        }
        await deletePost(id);
        setPosts((prev) => prev.filter((p) => p.id !== id));
    }

    if (loading) return <div className="spinner" />

    return (
        <div className="container">
            <h2 style={{marginBottom: '1.5rem'}}>👤 My profile</h2>
            {error && <div className="alert alert-error">{error}</div>}
            {msg && <div className="alert alert-success">{msg}</div>}

            <div className="profile-card">
                <div className="profile-avatar">{profile?.username?.[0]?.toUpperCase()}</div>
                <div className="profile-info">
                    <h3>{profile?.fullName || profile?.username}</h3>
                    <p>@{profile?.username}</p>
                    <p>{profile?.email}</p>
                </div>
                <button className="btn btn-outline btn-sm" style={{marginLeft: 'auto'}} onClick={() => setEditing(!editing)}>
                    {editing ? 'Cancel' : 'Edit Profile'}
                </button>
            </div>

            {editing && (
                <div className="post-detail" style={{marginBottom: '2rem'}}>
                    <h3 style={{marginBottom: '1rem'}}>Edit Profile</h3>
                    <form onSubmit={handleSave}>
                        <div className="form-group">
                            <lable>Full name</lable>
                            <input 
                                className="form-control"
                                value={form.fullName}
                                onChange={(e) => setForm({...form, fullName: e.target.value})}
                                placeholder="Your full name"
                            />
                        </div>
                        <div className="form-group">
                            <lable>Email</lable>
                            <input 
                                className="form-control"
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({...form, email: e.target.value})}
                                required
                            />
                        </div>
                        <div style={{display: 'flex', gap: '0.75rem'}}>
                            <button className="btn btn-outline" type="submit"> Save Changes</button>
                            <button className="btn btn-ghost" type="button" onClick={() => setEditing(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            <h3 style={{marginBottom: '1rem'}}>📋 My Posts ({posts.length})</h3>
            {posts.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">✍️</div>
                    <p>You haven't written any posts yet.</p>
                    <button className="btn btn-outline" onClick={() => navigate('/')}>Write a Post</button>
                </div>
            ) : (
                <div className="posts-grid">
                    {posts.map((post) => (
                        <PostCard 
                            key={post.id}
                            post={post}
                            currentUser={user}
                            onEdit={handleEditPost}
                            onDelete={handleDeletePost}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}