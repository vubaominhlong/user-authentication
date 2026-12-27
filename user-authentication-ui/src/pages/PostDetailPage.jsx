import {useState, useEffect} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPost, updatePost, deletePost } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import PostModal from '../components/PostModal';

export default function PostDetailPage() {
    const {id} = useParams();
    const navigate = useNavigate();
    const {user} = useAuth();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showEdit, setShowEdit] = useState(false);

    useEffect(() => {
        getPost(id)
        .then((res) => setPost(res.data))
        .catch(() => setError('Post not found'))
        .finally(() => setLoading(false));
    }, [id]);

    const handleUpdate = async (data) => {
        const res = await updatePost(id, data);
        setPost(res.data)
        setShowEdit(false);
    }

    const handleDelete = async () => {
        if (!window.confirm('Delete this post')) {
            return ;
        }
        await deletePost(id);
        navigate('/');
    }

    const formatDate = (ts) => ts ? new Date(ts).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    }) : '-';

    if (loading) {
        return <div className='spinner' />
    }

    if (error) {
        return (
            <div className='container'>
                <div className='alert alert-error'>{error}</div>
                <button className='btn btn-ghost' onClick={() => navigate('/')}>⬅️ Back</button>
            </div>
        )
    }
    return (
        <div className='container'>
            <button className='btn btn-ghost btn-sm' style={{marginBottom: '1rem'}} onClick={() => navigate('/')}>
                ⬅️ Back to Posts
            </button>

            <div className='post-detail'>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem'}}>
                    <h1>{post.title}</h1>
                    {user?.username === post.authorName && (
                        <div style={{display: 'flex', gap: '0.5rem', flexShrink: 0}}>
                            <button className='btn btn-outline btn-sm' onClick={() => setShowEdit(true)}>Edit</button>
                            <button className='btn btn-danger btn-sm' onClick={handleDelete}>Delete</button>
                        </div>
                    )}
                </div>

                <div className='post-detail-meta'>
                    <span>✍️ {post.authorName}</span>
                    <span>📆 {formatDate(post.createdAt)}</span>
                    {post.updatedAt !== post.createdAt && <span>✏️ Updated {formatDate(post.updatedAt)}</span>}
                </div>

                <div className='post-detail-body'>{post.content}</div>
            </div>
            {showEdit && (
                <PostModal post={post} onSave={handleUpdate} onClose={() => setShowEdit(false)} />
            )}
        </div>
    );
}