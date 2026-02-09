import { useState, useEffect } from 'react';
import { getAdminStats, getAdminUsers, verifyUser, logout } from '../api';

interface Stats {
    users: { total: number; verified: number };
    listings: { total: number };
    interactions: { total: number };
}

interface User {
    id: string;
    phoneHash: string;
    isVerified: boolean;
    trustScore: number;
    roles: string[];
}

function AdminDashboard() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [statsData, usersData] = await Promise.all([getAdminStats(), getAdminUsers()]);
            setStats(statsData);
            setUsers(usersData);
        } catch (err) {
            console.error(err);
            alert('Failed to load admin data. Are you an admin?');
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (userId: string) => {
        if (!window.confirm('Verify this user?')) return;
        try {
            await verifyUser(userId);
            setUsers(users.map(u => u.id === userId ? { ...u, isVerified: true } : u));
        } catch (err) {
            alert('Verification failed');
        }
    };

    if (loading) return <div>Loading Admin Dashboard...</div>;

    return (
        <div className="app-container" style={{ maxWidth: '1200px' }}>
            <header className="header" style={{ justifyContent: 'space-between' }}>
                <h1>Admin HQ 🛡️</h1>
                <div>
                    <button onClick={() => window.location.href = '/'} style={{ marginRight: '10px' }}>Back to App</button>
                    <button onClick={() => { logout(); window.location.reload(); }}>Logout</button>
                </div>
            </header>

            {stats && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
                    <div className="card">
                        <h3>Users</h3>
                        <p className="stat-number">{stats.users.total}</p>
                        <small>{stats.users.verified} Verified</small>
                    </div>
                    <div className="card">
                        <h3>Listings</h3>
                        <p className="stat-number">{stats.listings.total}</p>
                    </div>
                    <div className="card">
                        <h3>Interactions</h3>
                        <p className="stat-number">{stats.interactions.total}</p>
                    </div>
                </div>
            )}

            <h2>User Management</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
                <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '2px solid #ddd' }}>
                        <th>ID</th>
                        <th>Phone</th>
                        <th>Trust Score</th>
                        <th>Roles</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={{ padding: '10px' }}>{user.id.slice(0, 8)}...</td>
                            <td>{user.phoneHash}</td>
                            <td>{user.trustScore}</td>
                            <td>{user.roles.join(', ')}</td>
                            <td>
                                {user.isVerified ? (
                                    <span style={{ color: 'green', fontWeight: 'bold' }}>Verified ✅</span>
                                ) : (
                                    <span style={{ color: 'orange' }}>Pending ⏳</span>
                                )}
                            </td>
                            <td>
                                {!user.isVerified && (
                                    <button onClick={() => handleVerify(user.id)} style={{ background: '#4CAF50' }}>
                                        Verify
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default AdminDashboard;
