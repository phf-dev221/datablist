import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import SimpleChart from '../components/SimpleChart';
import { historyService } from '../services/fileServices';
import './Profile.css';

const Profile = () => {
    const { user } = useAuth();
    const [history, setHistory]     = useState([]);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading]     = useState(true);

    useEffect(() => {
        Promise.all([
            historyService.getHistory(),
            historyService.getChartData()
        ])
        .then(([histRes, chartRes]) => {
            setHistory(histRes.data)
            setChartData(chartRes.data)
        })
        .catch(() => {})
        .finally(() => setLoading(false))
    }, [])

    return (
        <div className="profile-page">
            <div className="page-header">
                <h1 className="page-title">Profile</h1>
                <p className="page-subtitle">Aperçu et activité de votre compte</p>
            </div>

            <div className="profile-grid">
                <div className="profile-info">
                    <div className="profile-card">
                        <div className="profile-avatar-large">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <h2 className="profile-name">{user?.name}</h2>
                        <p className="profile-email">{user?.email}</p>
                        <div className="profile-meta">
                            <div className="meta-item">
                                <span className="meta-label">Membre Depuis</span>
                                <span className="meta-value">
                                    {user?.joinedDate
                                        ? new Date(user.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                                        : 'N/A'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="stats-summary">
                        <StatCard
                            title="Files Processed"
                            value={user?.totalFilesProcessed || 0}
                            icon="📄"
                        />
                        <StatCard
                            title="Rows Cleaned"
                            value={(user?.totalRowsCleaned || 0).toLocaleString()}
                            icon="✓"
                        />
                    </div>
                </div>

                <div className="profile-activity">
                    {chartData.length > 0 ? (
                        <SimpleChart
                            data={chartData}
                            title="Files Processed (Last 7 Days)"
                        />
                    ) : (
                        <div className="simple-chart">
                            <h3 className="chart-title">Fichiers traités (Last 7 Days)</h3>
                            <div className="empty-state">
                                <span className="empty-icon">📊</span>
                                <p>Aucune activité ces 7 derniers jours</p>
                            </div>
                        </div>
                    )}

                    <div className="history-section">
                        <h3 className="section-label">Historique Récente</h3>
                        <div className="history-list">
                            {loading ? (
                                <div className="empty-state">
                                    <span className="empty-icon">⏳</span>
                                    <p>Loading history...</p>
                                </div>
                            ) : history.length === 0 ? (
                                <div className="empty-state">
                                    
                                    <p>Aucun historique pour le moment. Nettoyez ou convertissez un fichier pour commencer.!</p>
                                </div>
                            ) : (
                                history.map((file) => (
                                    <div key={file.id} className="history-item">
                                        <div className="history-icon">
                                            {file.action === 'convert' ? '⇄' : '✓'}
                                        </div>
                                        <div className="history-details">
                                            <div className="history-name">{file.filename}</div>
                                            <div className="history-meta">
                                                {file.action} • {file.rows.toLocaleString()} rows
                                            </div>
                                        </div>
                                        <div className="history-date">{file.created_at}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;