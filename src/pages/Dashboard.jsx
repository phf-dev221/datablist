import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import './Dashboard.css';
import { userService } from '../services/userServices';
import { historyService } from '../services/fileServices';


const Dashboard = () => {
    const { user, setUser } = useAuth();
    const [history, setHistory]   = useState([]);
    const [loading, setLoading]   = useState(true);

    useEffect(() => {
    Promise.all([
      userService.me(),
      historyService.getHistory()
    ])
    .then(([meRes, histRes]) => {
        setHistory(histRes.data)
        setUser(meRes.data) 
    })
    .catch(() => setHistory([]))
    .finally(() => setLoading(false))
}, [])

    const recentFiles = history.slice(0, 5)

    return (
        <div className="dashboard">
            <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-subtitle">Welcome back, {user?.name}</p>
            </div>

            <div className="stats-grid">
                <StatCard
                    title="Files Processed"
                    value={user?.totalFilesProcessed || 0}
                    icon="📄"
                    subtitle="All time"
                />
                <StatCard
                    title="Rows Cleaned"
                    value={(user?.totalRowsCleaned || 0).toLocaleString()}
                    icon="✓"
                    subtitle="Data processed"
                />
                <StatCard
                    title="Total Actions"
                    value={history.length}
                    icon="📊"
                    subtitle="Cleans & conversions"
                />
                <StatCard
                    title="Member Since"
                    value={user?.joinedDate
                        ? new Date(user.joinedDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                        : 'N/A'}
                    icon="◯"
                    subtitle="Account created"
                />
            </div>

            <div className="recent-activity">
                <div className="section-header">
                    <h2 className="section-title">Recent Activity</h2>
                </div>

                <div className="activity-list">
                    {loading ? (
                        <div className="empty-state">
                            <span className="empty-icon">⏳</span>
                            <p>Loading activity...</p>
                        </div>
                    ) : recentFiles.length === 0 ? (
                        <div className="empty-state">
                            
                            <p>No activity yet. Upload a file to get started!</p>
                        </div>
                    ) : (
                        recentFiles.map((file) => (
                            <div key={file.id} className="activity-item">
                                <div className="activity-icon">
                                    {file.action === 'convert' ? '⇄' : '✓'}
                                </div>
                                <div className="activity-details">
                                    <div className="activity-name">{file.filename}</div>
                                    <div className="activity-meta">
                                        {file.action} • {file.rows.toLocaleString()} rows • {file.created_at}
                                    </div>
                                </div>
<div className={`activity-badge ${file.action === 'clean' ? 'cleaning' : 'conversion'}`}>
    {file.action}
</div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;