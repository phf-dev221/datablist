import { useState, useRef } from 'react';
import FileUpload from '../components/FileUpload';
import Button from '../components/Button';
import './Convert.css';
import { userService } from '../services/userServices';

const allConversionOptions = [
    { value: 'csv-to-excel', label: 'CSV → Excel', from: 'csv', to: 'excel', ext: 'xlsx' },
    { value: 'csv-to-json',  label: 'CSV → JSON',  from: 'csv', to: 'json', ext: 'json' },
    { value: 'excel-to-csv', label: 'Excel → CSV', from: 'excel', to: 'csv', ext: 'csv'  },
    { value: 'excel-to-json',label: 'Excel → JSON',from: 'excel', to: 'json', ext: 'json' },
    { value: 'json-to-csv',  label: 'JSON → CSV',  from: 'json', to: 'csv', ext: 'csv'  },
    { value: 'json-to-excel',label: 'JSON → Excel',from: 'json', to: 'excel', ext: 'xlsx' },
]

const extensionMap = {
    'csv': 'csv',
    'xlsx': 'excel',
    'xls': 'excel',
    'json': 'json'
}

const getFileExtension = (filename) => {
    const parts = filename.split('.')
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : null
}

const getFormatFromExtension = (ext) => extensionMap[ext] || null

const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

// Parse first N rows of a CSV string
const parseCsvPreview = (text, maxRows = 5) => {
    const lines = text.trim().split('\n').slice(0, maxRows + 1)
    return lines.map(line =>
        line.split(',').map(cell => cell.replace(/^"|"$/g, '').trim())
    )
}

// Parse first N rows of a JSON (array of objects)
const parseJsonPreview = (text, maxRows = 5) => {
    try {
        const data = JSON.parse(text)
        const arr = Array.isArray(data) ? data : [data]
        const headers = Object.keys(arr[0] || {})
        const rows = arr.slice(0, maxRows).map(row => headers.map(h => String(row[h] ?? '')))
        return [headers, ...rows]
    } catch {
        return null
    }
}

const readFilePreview = (file, format) => {
    return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = (e) => {
            const text = e.target.result
            if (format === 'csv') resolve(parseCsvPreview(text))
            else if (format === 'json') resolve(parseJsonPreview(text))
            else resolve(null) // Excel: binary, skip text preview
        }
        reader.onerror = () => resolve(null)

        if (format === 'excel') {
            resolve(null) // can't easily preview xlsx without a lib
        } else {
            reader.readAsText(file)
        }
    })
}

const Convert = () => {
    const [selectedFile, setSelectedFile]     = useState(null)
    const [fileFormat, setFileFormat]         = useState(null)
    const [conversionType, setConversionType] = useState(null)
    const [converting, setConverting]         = useState(false)
    const [progress, setProgress]             = useState(0)      // 0–100
    const [convertedBlob, setConvertedBlob]   = useState(null)
    const [error, setError]                   = useState(null)
    const [previewRows, setPreviewRows]       = useState(null)   // [[col1, col2, ...], ...]
    const progressTimerRef                    = useRef(null)

    // Simulated progress that runs while converting
    const startFakeProgress = () => {
        setProgress(0)
        let current = 0
        progressTimerRef.current = setInterval(() => {
            current += Math.random() * 12
            if (current >= 90) {
                clearInterval(progressTimerRef.current)
                current = 90
            }
            setProgress(Math.min(Math.round(current), 90))
        }, 200)
    }

    const finishProgress = () => {
        clearInterval(progressTimerRef.current)
        setProgress(100)
    }

    const handleFileSelect = async (file) => {
        const ext    = getFileExtension(file.name)
        const format = getFormatFromExtension(ext)

        setSelectedFile(file)
        setFileFormat(format)
        setConvertedBlob(null)
        setError(null)
        setProgress(0)
        setPreviewRows(null)

        if (format) {
            const availableConversions = allConversionOptions.filter(o => o.from === format)
            if (availableConversions.length > 0) {
                setConversionType(availableConversions[0].value)
            }
            const rows = await readFilePreview(file, format)
            setPreviewRows(rows)
        }
    }

    const handleConvert = async () => {
        if (!selectedFile) return

        setConverting(true)
        setError(null)
        setConvertedBlob(null)
        startFakeProgress()

        try {
            const response = await userService.convertFile(selectedFile, conversionType)
            finishProgress()
            setConvertedBlob(response.data)
        } catch (err) {
            clearInterval(progressTimerRef.current)
            setProgress(0)
            setError(err.response?.data?.error || "Conversion failed. Please try again.")
        } finally {
            setConverting(false)
        }
    }

    const handleDownload = () => {
        if (!convertedBlob) return
        const option = allConversionOptions.find(o => o.value === conversionType)
        const url    = URL.createObjectURL(convertedBlob)
        const link   = document.createElement('a')
        link.href     = url
        link.download = `converted.${option.ext}`
        link.click()
        URL.revokeObjectURL(url)
    }

    const handleReset = () => {
        setSelectedFile(null)
        setFileFormat(null)
        setConvertedBlob(null)
        setConverting(false)
        setError(null)
        setConversionType(null)
        setProgress(0)
        setPreviewRows(null)
    }

    const targetFormat = conversionType ? conversionType.split('-to-')[1]?.toUpperCase() : null
    const fileSizeWarning = selectedFile && selectedFile.size > 10 * 1024 * 1024

    return (
        <div className="convert-page">
            <div className="page-header">
                <h1 className="page-title">Convert Files</h1>
                <p className="page-subtitle">Convert between CSV, Excel, and JSON formats</p>
            </div>

            <div className="convert-container">

                {/* ── STEP 1 ── */}
                <div className="convert-section">
                    <h3 className="section-label">1. Upload File</h3>
                    <FileUpload onFileSelect={handleFileSelect} />

                    {/* File info badge */}
                    {selectedFile && (
                        <div className="file-info">
                            <span className="file-info-icon">📄</span>
                            <span className="file-info-name">{selectedFile.name}</span>
                            <span className="file-info-sep">·</span>
                            <span className={`file-info-size ${fileSizeWarning ? 'file-info-size--warn' : ''}`}>
                                {formatFileSize(selectedFile.size)}
                                {fileSizeWarning && ' ⚠ Large file'}
                            </span>
                            {fileFormat && (
                                <>
                                    <span className="file-info-sep">·</span>
                                    <span className="file-info-format">{fileFormat.toUpperCase()}</span>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* ── STEP 1.5 — Preview ── */}
                {selectedFile && (
                    <div className="convert-section">
                        <h3 className="section-label">Preview</h3>

                        {previewRows && previewRows.length > 0 ? (
                            <div className="preview-wrapper">
                                <div className="preview-table-scroll">
                                    <table className="preview-table">
                                        <thead>
                                            <tr>
                                                {previewRows[0].map((col, i) => (
                                                    <th key={i}>{col}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {previewRows.slice(1).map((row, ri) => (
                                                <tr key={ri}>
                                                    {row.map((cell, ci) => (
                                                        <td key={ci}>{cell}</td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <p className="preview-note">Showing first {previewRows.length - 1} rows</p>
                            </div>
                        ) : (
                            <p className="placeholder-text">
                                {fileFormat === 'excel'
                                    ? 'Preview not available for Excel files'
                                    : 'Unable to parse file for preview'}
                            </p>
                        )}
                    </div>
                )}

                {/* ── STEP 2 ── */}
                <div className="convert-section">
                    <h3 className="section-label">2. Select Destination Format</h3>
                    {selectedFile && fileFormat ? (
                        <div className="conversion-options">
                            {allConversionOptions
                                .filter(option => option.from === fileFormat)
                                .map((option) => (
                                    <label key={option.value} className="conversion-option">
                                        <input
                                            type="radio"
                                            name="conversion"
                                            value={option.value}
                                            checked={conversionType === option.value}
                                            onChange={(e) => {
                                                setConversionType(e.target.value)
                                                setConvertedBlob(null)
                                                setError(null)
                                            }}
                                        />
                                        <span className="conversion-label">{option.label}</span>
                                    </label>
                                ))}
                        </div>
                    ) : (
                        <p className="placeholder-text">Upload a file first to see available conversion options</p>
                    )}
                </div>

                {/* ── STEP 3 ── */}
                <div className="convert-section">
                    <h3 className="section-label">3. Convert</h3>

                    {error && (
                        <div className="error-message">
                            <span>⚠️ {error}</span>
                        </div>
                    )}

                    <div className="convert-actions">
                        <Button
                            onClick={handleConvert}
                            disabled={!selectedFile || !conversionType || converting || !!convertedBlob}
                        >
                            {converting ? 'Converting...' : 'Convert File'}
                        </Button>

                        {convertedBlob && (
                            <>
                                <Button variant="secondary" onClick={handleDownload}>
                                    Download Converted File
                                </Button>
                                <Button variant="ghost" onClick={handleReset}>
                                    Convert Another File
                                </Button>
                            </>
                        )}
                    </div>

                    {/* Progress bar */}
                    {(converting || (progress > 0 && progress < 100)) && (
                        <div className="progress-wrapper">
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <span className="progress-label">{progress}%</span>
                        </div>
                    )}

                    {convertedBlob && (
                        <div className="success-message">
                            <span className="success-icon">✓</span>
                            <div>
                                <div className="success-title">Conversion Complete!</div>
                                <div className="success-text">
                                    Your file has been successfully converted to {targetFormat} format
                                </div>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    )
}

export default Convert