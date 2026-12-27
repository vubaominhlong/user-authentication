import {useState} from 'react';

export default function PostModal({post, onSave, onClose}) {
    const [form, setForm] = useState({
        title: post?.title || '',
        content: post?.content || ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.prevenDefault();
        if (!form.title.trim()) {
            return setError('Title is required');
        }
        setError('');
        setLoading(true);
        try {
            await onSave(form);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save post');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className='modal-overlay' onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className='modal'>
                <div className='modal-header'>
                    <h3>{post ? '✏️ Edit Post: ' : '📝 New Post'}</h3>
                    <button className='modal-close' onClick={onClose}>x</button>
                </div>

                {error && <div className='alert alert-error'>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className='form-group'>
                        <label>Title</label>
                        <input
                            className='form-control'
                            placeholder='Post title'
                            value={form.title}
                            onChange={(e) => setForm({...form, title: e.target.value})}
                            required
                            autoFocus
                        />
                    </div>
                    <div className='form-group'>
                        <label>Content</label>
                        <textarea 
                            className='form-control'
                            placeholder='Write your post content here...'
                            value={form.content}
                            onChange={(e) => setForm({...form, content: e.target.value})}
                            rows = {6}
                        />
                    </div>
                    <div className='modal-footer'>
                        <button type='button' className='btn btn-ghost' onClick={onClose}>Cancel</button>
                        <button type='submit' className='btn btn-outline' disabled={loading}>
                            {loading ? 'Saving...': post ? 'Update Post' : 'Create Post'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}