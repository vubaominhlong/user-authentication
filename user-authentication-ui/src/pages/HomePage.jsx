import {useState, useEffect, useCallback} from 'react';
import { getPosts, createPost, updatePost, deletePost, searchPosts } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import PostModal from '../components/PostModal';
import PostCard from '../components/PostCard';

const PAGE_SIZE = [5, 10, 20]

export default function HomePage() {
    const {user} = useAuth();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeSearch, setActiveSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editPost, setEditPost] = useState(null);
    const [error, setError] = useState('');

    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [isFirst, setIsFirst] = useState(true);
    const [isLast, setIsLast] = useState(true);

    const fetchPosts = useCallback(
        async (p = page, s = size, query = activeSearch) => {
            setLoading(true);
            setError('');
            try {
                const res = query
                ? await searchPosts(query, p, s)
                : await getPosts(p, s);
                const data = res.data;
                setPosts(data.content);
                setPage(data.page);
                setTotalPages(data.totalPages);
                setTotalElements(data.totalElements);
                setIsFirst(data.first);
                setIsLast(data.last);
            } catch {
                setError('Failed to load posts');
            } finally {
                setLoading(false);
            }
        }, [page, size, activeSearch]
    )

    useEffect(() => {fetchPosts(0, size, activeSearch)}, []);

    const handleSearch = () => {
        setActiveSearch(searchTerm);
        setPage(0);
        fetchPosts(0, size, searchTerm);
    }

    const handleClear = () => {
        setSearchTerm('');
        setActiveSearch('');
        setPage(0);
        fetchPosts(0, size, '');
    }

    const handlePageChange = (newPage) => {
        if (newPage < 0 || newPage >= totalPages) return;
        setPage(newPage);
        fetchPosts(newPage, size, activeSearch);
    }

    const handleSizeChange = (newSize) => {
        setSize(newSize);
        setPage(0);
        fetchPosts(0, newSize, activeSearch);
    }

    const handleCreate = async (data) => {
        await createPost(data);
        setShowModal(false);
        fetchPosts(0, size, activeSearch);
    }

    const handleEdit = (post) => {
        setEditPost(post);
        setShowModal(true);
    }

    const handleUpdate = async (data) => {
        await updatePost(editPost.id, data);
        setShowModal(false);
        setEditPost(null);
        fetchPosts(page, size, activeSearch);
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this post?')) {
            return;
        }
        await deletePost(id);
        const newPage =  posts.length === 1 && page > 0 ? page - 1 : page;
        fetchPosts(newPage, size, activeSearch);
    }

    return (
        <div className='container'>
            <div className='posts-header'>
                <h2>📋 Posts</h2>
                <button className='btn btn-outline' 
                onClick={() => {
                    setEditPost(null);
                    setShowModal(true);
                }}>
                    + New Post
                </button>
            </div>

            <div className='search-bar'>
                <input 
                    className='form-control'
                    placeholder='Search posts by title...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button className='btn btn-ghost' onClick={handleSearch}>Search</button>

                {searchTerm && (
                    <button className='btn btn-ghost' onClick={() => {setSearchTerm(''); fetchPosts()}}>
                        Clear
                    </button>
                )}
            </div>
            
            {error && <div className='alert alert-error'>{error}</div>}

            <div className='pagination-bar'>
                <span className='pagination-info'>
                    {
                        totalElements > 0 ? `${totalElements.toLocaleString()} posts - page ${page + 1} of ${totalPages}` : ''
                    }
                </span>
                <div className='pagination-size'>
                    <span>Show:</span>
                    {
                        PAGE_SIZE.map(
                            (s) => (<button key={s} 
                                        className={`btn btn-ghost size-btn ${size === s ? 'active' : ''}`}
                                        onClick={() => handleSizeChange(s)}>{s}</button>)
                        )
                    }
                </div>
            </div>

            {loading ? (
                <div className='spinner' />
            ) : posts.length ===0 ? (
                <div className='empty-state'>
                    <div className='empty-state-icon'>📪</div>
                    <p>No posts found. Be the first to write one!</p>
                    <button className='btn btn-outline' 
                            onClick={
                                () => {
                                    setEditPost(null);
                                    setShowModal(true);
                                }}>
                        Create Post
                    </button>
                </div>    
            ) : (
                <div className='posts-grid'>
                    {posts.map(
                        (post) => (
                            <PostCard 
                                key={post.id}
                                post={post}
                                currentUser={user}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        )
                    )}

                </div>
            )}

            {totalPages > 1 && (
                <div className='pagination-nav'>
                    <button
                        className='btn btn-ghost'
                        onClick={() => handlePageChange(0)}
                        disabled = {isFirst}>⏪️ First</button>
                    <button
                        className='btn btn-ghost'
                        onClick={() => handlePageChange(page - 1)}
                        disabled = {isFirst}>◀️ Prev</button>
                    {Array.from({length: Math.min(5, totalPages)}, (_, i) => {
                        const start = Math.max(0, Math.min(page - 2, totalPages - 5))
                        const p = start + i;
                        return (
                            <button 
                                key={p}
                                className={`btn btn-ghost page-num ${p === page ? 'active' : ''}`}
                                onClick={() => handlePageChange(p)}
                            >{p + 1}</button>
                        )
                    })}   
                    <button
                        className='btn btn-ghost'
                        onClick={() => handlePageChange(page + 1)}
                        disabled = {page >= totalPages - 1}>Next ▶️</button>
                    <button
                        className='btn btn-ghost'
                        onClick={() => handlePageChange(totalPages - 1)}
                        disabled = {page >= totalPages - 1}>Last ⏩️</button>
                </div>
            )}

            {showModal && (
                <PostModal 
                    post={editPost}
                    onSave={editPost ? handleUpdate : handleCreate}
                    onClose={
                        () => {
                            setShowModal(false);
                            setEditPost(null);
                        }
                    }
                />
            )}
        </div>
    );
}

