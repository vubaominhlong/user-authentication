import { useEffect, useState } from "react";
import { getUsers } from "../api/endpoints";

const PAGE_SIZE = [5, 10, 20];

export default function Userspage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [isFirst, setIsFirst] = useState(true);
    const [isLast, setIsLast] = useState(true);

    const loadUsers = async (nextPage = page, nextSize = size) => {
        setLoading(true);
        setError('');
        try {
            const res = await getUsers(nextPage, nextSize);
            const data = res.data;
            setUsers(data.content || []);
            setPage(data.page);
            setTotalPages(data.totalPages);
            setTotalElements(data.totalElements);
            setIsFirst(data.first);
            setIsLast(data.last);
        } catch {
            setError('Failed to load users');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadUsers(0, size)
    }, []);

    const changePage = (p) => {
        if (p < 0 || p >= totalPages) return;
        loadUsers(p, size);
    };

    const changeSize = (s) => {
        setSize(s);
        loadUsers(0, s);
    }

    return (
        <div className="container">
            <div className="posts-header">
                <h2>👥 Users</h2>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="pagination-bar">
                <span className="pagination-info">
                    {totalElements > 0 ? `${totalElements.toLocaleString()} users - page ${page + 1} of ${totalPages}` : ''}
                </span>
                <div className="pagination-size">
                    <span>Show:</span>
                    {PAGE_SIZE.map((s) => (
                        <button
                            key={s}
                            className={`btn btn-ghost size-btn ${size === s ? 'active' : ''}`}
                            onClick={() => changeSize(s)}
                        >{s}</button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="spinner" />
            ): users.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">📪</div>
                    <p>No users found.</p>
                </div>
            ):(
                <div className="users-table-card">
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Full Name</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id}>
                                    <td className="users-id">#{u.id}</td>
                                    <td>
                                        <div className="users-name">
                                            <span className="users-avatar">{u.username?.[0]?.toUpperCase() || '?'}</span>
                                            <strong>{u.username}</strong>
                                        </div>
                                    </td>
                                    <td className="users-email">{u.email}</td>
                                    <td>{u.fullName || '-'}</td>
                                    <td>
                                        <span className={`status-badge ${u.isActive ? 'status-active' : 'status-inactive'}`}>
                                            {u.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )} 

            {totalPages > 1 && (
                <div className="pagination-nav">
                    <button className="btn btn-ghost" onClick={() => changePage(0)} disabled={isFirst}>⏪️ First</button>
                    <button className="btn btn-ghost" onClick={() => changePage(page - 1)} disabled={isFirst}>◀️ Prev</button>
                    <button className="btn btn-ghost" onClick={() => changePage(page + 1)} disabled={page >= totalPages - 1}>Next ▶️</button>
                    <button className="btn btn-ghost" onClick={() => changePage(totalPages - 1)} disabled={page >= totalPages - 1}>Last ⏩️</button>
                </div>
            )}
        </div>
    )
}