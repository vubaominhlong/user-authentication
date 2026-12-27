import { useNavigate } from "react-router-dom";

export default function PostCard({post, currentUser, onEdit, onDelete}) {
    const navigate = useNavigate();

    const formatDate = (ts) => ts ? new Date(ts).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: "numeric"
    }) : '-';

    const isOwner = currentUser?.username === post.authorName;

    return (
        <div className="post-card">
            <div className="post-card-header">
                <span className="post-card-title" onClick={() => navigate(`/posts/${post.id}`)}>{post.title}</span>
                {isOwner && (
                    <div className="post-card-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => onEdit(post)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => onDelete(post.id)}>Delete</button>
                    </div>
                )}    
            </div>

            <p className="post-card-content">{post.content || 'No content.'}</p>

            <div className="post-card-meta">
                <span className="badge">{post.authorName}</span>
                <span >📆{formatDate(post.createAt)}</span>
                <span style={{marginLeft: 'auto', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600}} 
                onClick={() => navigate(`/posts/${id}`)}>
                    Read more ➡️
                </span>
            </div>
            
        </div>
    );
}