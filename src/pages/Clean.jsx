import { useState } from 'react';
import FileUpload from '../components/FileUpload';
import Button from '../components/Button';
import DataTable from '../components/DataTable';
import StatCard from '../components/StatCard';
import './Clean.css';
import { userService } from '../services/userServices';
import { historyService } from '../services/fileServices';

// ── helpers ──────────────────────────────────────────────────────────────────

const TYPE_LABELS = {
    numeric:  { label: 'Numeric',  color: '#3b82f6' },
    datetime: { label: 'Date',     color: '#8b5cf6' },
    boolean:  { label: 'Boolean',  color: '#f59e0b' },
    text:     { label: 'Text',     color: '#10b981' },
}

const Pill = ({ type }) => {
    const { label, color } = TYPE_LABELS[type] ?? { label: type, color: '#94a3b8' }
    return (
        <span className="diag-pill" style={{ background: color + '22', color }}>
            {label}
        </span>
    )
}

const Bar = ({ pct, color = '#ef4444' }) => (
    <div className="diag-bar-track">
        <div className="diag-bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
)

// ── Diagnostic panel (before clean) ──────────────────────────────────────────

const DiagnosticPanel = ({ diag }) => {
    if (!diag) return null

    const { total_rows, total_cols, total_missing, duplicates, completeness, columns } = diag
    const hasMissing   = total_missing > 0
    const hasDuplicates = duplicates > 0
    const hasOutliers  = columns.some(c => c.outliers > 0)

    return (
        <div className="diagnostic-panel">
            <h3 className="section-label">File Diagnostic</h3>

            {/* Summary cards */}
            <div className="diag-summary">
                <div className="diag-card">
                    <span className="diag-card-value">{total_rows.toLocaleString()}</span>
                    <span className="diag-card-label">Rows</span>
                </div>
                <div className="diag-card">
                    <span className="diag-card-value">{total_cols}</span>
                    <span className="diag-card-label">Columns</span>
                </div>
                <div className={`diag-card ${hasMissing ? 'diag-card--warn' : 'diag-card--ok'}`}>
                    <span className="diag-card-value">{total_missing.toLocaleString()}</span>
                    <span className="diag-card-label">Missing values</span>
                </div>
                <div className={`diag-card ${hasDuplicates ? 'diag-card--warn' : 'diag-card--ok'}`}>
                    <span className="diag-card-value">{duplicates.toLocaleString()}</span>
                    <span className="diag-card-label">Duplicates</span>
                </div>
                <div className={`diag-card ${completeness < 90 ? 'diag-card--warn' : 'diag-card--ok'}`}>
                    <span className="diag-card-value">{completeness}%</span>
                    <span className="diag-card-label">Completeness</span>
                </div>
            </div>

            {/* Issues summary */}
            {(hasMissing || hasDuplicates || hasOutliers) && (
                <div className="diag-issues">
                    {hasMissing    && <span className="diag-issue">⚠ {total_missing} missing values will be filled</span>}
                    {hasDuplicates && <span className="diag-issue">⚠ {duplicates} duplicate rows will be removed</span>}
                    {hasOutliers   && <span className="diag-issue">⚠ Outliers detected in numeric columns</span>}
                </div>
            )}

            {/* Per-column breakdown */}
            <div className="diag-columns-wrapper">
                <table className="diag-table">
                    <thead>
                        <tr>
                            <th>Column</th>
                            <th>Type</th>
                            <th>Missing</th>
                            <th>Unique</th>
                            <th>Outliers</th>
                            <th>Range</th>
                        </tr>
                    </thead>
                    <tbody>
                        {columns.map(col => (
                            <tr key={col.name} className={col.missing > 0 ? 'diag-row--warn' : ''}>
                                <td className="diag-col-name">{col.name}</td>
                                <td><Pill type={col.type} /></td>
                                <td>
                                    {col.missing > 0 ? (
                                        <div className="diag-missing-cell">
                                            <Bar pct={col.missing_pct} />
                                            <span>{col.missing} ({col.missing_pct}%)</span>
                                        </div>
                                    ) : (
                                        <span className="diag-ok">✓</span>
                                    )}
                                </td>
                                <td>{col.unique}</td>
                                <td>
                                    {col.outliers != null
                                        ? col.outliers > 0
                                            ? <span className="diag-warn-text">{col.outliers}</span>
                                            : <span className="diag-ok">✓</span>
                                        : '—'}
                                </td>
                                <td className="diag-range">
                                    {col.min != null
                                        ? `${col.min} → ${col.max}`
                                        : '—'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

// ── Post-clean summary ────────────────────────────────────────────────────────

const CleanSummary = ({ result }) => {
    const { diagnostic, rows_cleaned } = result
    if (!diagnostic) return null

    const { duplicates, total_missing } = diagnostic
    const fixed = rows_cleaned
    const removed = duplicates

    return (
        <div className="clean-summary">
            <h3 className="section-label">What was done</h3>
            <div className="clean-summary-grid">
                {removed > 0 && (
                    <div className="clean-summary-item">
                        <span className="cs-icon">🗑</span>
                        <div>
                            <strong>{removed}</strong> duplicate row{removed > 1 ? 's' : ''} removed
                        </div>
                    </div>
                )}
                {fixed > 0 && (
                    <div className="clean-summary-item">
                        <span className="cs-icon">✏️</span>
                        <div>
                            <strong>{fixed}</strong> missing value{fixed > 1 ? 's' : ''} filled
                            <span className="cs-sub"> (mean for numbers, "Unknown" for text, 1900-01-01 for dates)</span>
                        </div>
                    </div>
                )}
                {fixed === 0 && removed === 0 && (
                    <div className="clean-summary-item">
                        <span className="cs-icon">✅</span>
                        <div>File was already clean — no changes needed</div>
                    </div>
                )}
            </div>
        </div>
    )
}

// ── Main component ────────────────────────────────────────────────────────────

const Clean = () => {
    const [selectedFile, setSelectedFile] = useState(null)
    const [processing, setProcessing]     = useState(false)
    const [diagLoading, setDiagLoading]   = useState(false)
    const [downloading, setDownloading]   = useState(false)
    const [error, setError]               = useState(null)
    const [result, setResult]             = useState(null)
    const [rawPreview, setRawPreview]     = useState(null)
    const [diagnostic, setDiagnostic]     = useState(null) // avant nettoyage

    const handleFileSelect = async (file) => {
        setSelectedFile(file)
        setResult(null)
        setError(null)
        setDiagnostic(null)
        setRawPreview(null)

        previewFile(file)
        await fetchDiagnostic(file)
    }

    // Diagnostic via API (analyse back-end complète)
    const fetchDiagnostic = async (file) => {
        setDiagLoading(true)
        try {
            const formData = new FormData()
            formData.append('file', file)
            const response = await historyService.diagnose(formData) // POST /diagnose
            setDiagnostic(response.data)
        } catch {
            // fallback silencieux, le diagnostic est optionnel
        } finally {
            setDiagLoading(false)
        }
    }

    const handleNormalize = async () => {
        if (!selectedFile) return
        setProcessing(true)
        setError(null)

        try {
            const response = await userService.uploadAndClean(selectedFile)
            setResult(response.data)
        } catch (err) {
            setError(err.response?.data?.error || "Processing failed. Please try again.")
        } finally {
            setProcessing(false)
        }
    }

    const handleDownload = async () => {
        if (!selectedFile) return
        setDownloading(true)

        try {
            const response = await userService.downloadCleaned(selectedFile)
            const url  = URL.createObjectURL(response.data)
            const link = document.createElement('a')
            link.href     = url
            link.download = `cleaned_${selectedFile.name}`
            link.click()
            URL.revokeObjectURL(url)
        } catch {
            setError("Download failed. Please try again.")
        } finally {
            setDownloading(false)
        }
    }

    const previewFile = (file) => {
        const extension = file.name.split('.').pop().toLowerCase()
        const reader = new FileReader()

        reader.onload = (e) => {
            try {
                if (extension === 'csv') {
                    const text = e.target.result
                    const lines = text.trim().split('\n')
                    const headers = lines[0].split(',').map(h => h.trim())
                    const rows = lines.slice(1, 11).map(line => {
                        const values = line.split(',')
                        return headers.reduce((obj, h, i) => {
                            obj[h] = values[i]?.trim() ?? ''
                            return obj
                        }, {})
                    })
                    setRawPreview({ columns: headers, rows })
                } else if (extension === 'json') {
                    const data = JSON.parse(e.target.result)
                    const arr = Array.isArray(data) ? data.slice(0, 10) : [data]
                    setRawPreview({ columns: Object.keys(arr[0]), rows: arr })
                } else {
                    setRawPreview(null)
                }
            } catch {
                setRawPreview(null)
            }
        }

        if (extension === 'json' || extension === 'csv') {
            reader.readAsText(file)
        }
    }

    const handleReset = () => {
        setSelectedFile(null)
        setResult(null)
        setError(null)
        setDiagnostic(null)
        setRawPreview(null)
    }

    const columns = result?.data_preview?.length ? Object.keys(result.data_preview[0]) : []
    const rows    = result?.data_preview ?? []

    return (
        <div className="clean-page">
            <div className="page-header">
                <h1 className="page-title">Clean Data</h1>
                <p className="page-subtitle">Remove duplicates, fill missing values, and normalize data</p>
            </div>

            <div className="clean-container">
                {!result ? (
                    <div className="upload-section">
                        <h3 className="section-label">Upload Your Data</h3>
                        <FileUpload onFileSelect={handleFileSelect} />

                        {error && (
                            <div className="error-message">
                                <span>⚠️ {error}</span>
                            </div>
                        )}

                        {/* Preview brute */}
                        {rawPreview && (
                            <div className="data-preview">
                                <h3 className="section-label">File Preview (First 10 Rows)</h3>
                                <DataTable columns={rawPreview.columns} rows={rawPreview.rows} />
                            </div>
                        )}

                        {/* Diagnostic */}
                        {diagLoading && (
                            <p className="placeholder-text">Analyzing file…</p>
                        )}
                        {!diagLoading && diagnostic && (
                            <DiagnosticPanel diag={diagnostic} />
                        )}

                        {/* Action */}
                        {selectedFile && (
                            <div className="file-selected-actions">
                                <p className="file-selected">📄 {selectedFile.name}</p>
                                <Button onClick={handleNormalize} disabled={processing || diagLoading}>
                                    {processing ? 'Normalizing...' : 'Normalize Data'}
                                </Button>
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="data-overview">
                            <div className="overview-header">
                                <h3 className="section-label">Data Overview</h3>
                                <Button variant="ghost" onClick={handleReset}>
                                    Upload New File
                                </Button>
                            </div>

                            <div className="overview-stats">
                                <StatCard title="Total Rows"            value={rows.length} />
                                <StatCard title="Columns"               value={columns.length} />
                                <StatCard
                                    title="Rows Cleaned"
                                    value={result.rows_cleaned}
                                    subtitle={result.rows_cleaned > 0 ? 'Values fixed' : 'Already clean'}
                                />
                                <StatCard title="Total Files Processed" value={result.total_files_processed} />
                            </div>
                        </div>

                        {/* Résumé des actions de nettoyage */}
                        <CleanSummary result={result} />

                        <div className="data-preview">
                            <h3 className="section-label">Data Preview (First 20 Rows)</h3>
                            <DataTable columns={columns} rows={rows} />
                        </div>

                        <div className="cleaning-actions">
                            <h3 className="section-label">Export</h3>
                            <div className="final-actions">
                                <Button onClick={handleDownload} disabled={downloading}>
                                    {downloading ? 'Preparing...' : `Download Cleaned ${selectedFile.name.split('.').pop().toUpperCase()}`}
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default Clean