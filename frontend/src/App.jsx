import { useEffect, useMemo, useRef, useState } from 'react'
import heroImg from './assets/hero.png'
import './App.css'

const uploadTips = [
  'Use a clear top-side photo of one leaf.',
  'Avoid heavy shadows and wet leaf surfaces.',
  'Keep the affected area inside the frame.',
]

const healthChecks = [
  { label: 'Model', value: 'CNN classifier' },
  { label: 'Input', value: 'Leaf image' },
  { label: 'Output', value: 'Disease and care' },
]

function formatDiseaseName(name) {
  if (!name) return 'Awaiting scan'
  return name.replaceAll('_', ' ')
}

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const inputRef = useRef(null)

  const confidence = useMemo(() => {
    const value = Number(result?.confidence ?? 0)
    return Number.isFinite(value) ? Math.min(Math.max(value, 0), 100) : 0
  }, [result])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  function handleFileChange(event) {
    const file = event.target.files?.[0]
    setResult(null)
    setError('')

    if (!file) {
      setSelectedFile(null)
      setPreviewUrl('')
      return
    }

    if (!file.type.startsWith('image/')) {
      setSelectedFile(null)
      setPreviewUrl('')
      setError('Please choose a valid leaf image file.')
      return
    }

    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  async function handleAnalyze() {
    if (!selectedFile) {
      setError('Upload a leaf image before starting the scan.')
      return
    }

    const formData = new FormData()
    formData.append('image', selectedFile)

    setIsLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('/predict', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok || data.error) {
        throw new Error(data.error || 'The scan could not be completed.')
      }

      setResult(data)
    } catch (scanError) {
      setError(
        scanError.message ||
          'Could not reach the prediction server. Check that Flask is running.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  function handleReset() {
    setSelectedFile(null)
    setPreviewUrl('')
    setResult(null)
    setError('')

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-section" aria-labelledby="page-title">
        <div className="hero-copy">
          <p className="eyebrow">Plant Disease Detection</p>
          <h1 id="page-title">Scan a leaf and get fast crop-care guidance</h1>
          <p className="hero-text">
            Upload a plant leaf image to identify common disease patterns and
            review the recommended next step from your trained model.
          </p>

          <div className="hero-actions">
            <button
              className="primary-button"
              type="button"
              onClick={() => inputRef.current?.click()}
            >
              Choose image
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={handleAnalyze}
              disabled={isLoading}
            >
              {isLoading ? 'Scanning...' : 'Run diagnosis'}
            </button>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <img src={heroImg} alt="" />
        </div>
      </section>

      <section className="workspace" aria-label="Leaf diagnosis workspace">
        <div className="upload-panel">
          <div className="panel-header">
            <div>
              <p className="section-kicker">Image input</p>
              <h2>Leaf sample</h2>
            </div>
            <button className="text-button" type="button" onClick={handleReset}>
              Clear
            </button>
          </div>

          <label className="drop-zone" htmlFor="leaf-image">
            <input
              id="leaf-image"
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
            {previewUrl ? (
              <img className="preview-image" src={previewUrl} alt="Selected leaf" />
            ) : (
              <span className="drop-content">
                <span className="upload-mark" aria-hidden="true">
                  +
                </span>
                <span className="drop-title">Drop or browse for a leaf photo</span>
                <span className="drop-note">JPG, PNG, or WEBP images work best.</span>
              </span>
            )}
          </label>

          <div className="file-row">
            <span>{selectedFile ? selectedFile.name : 'No image selected'}</span>
            <span>{selectedFile ? `${Math.ceil(selectedFile.size / 1024)} KB` : ''}</span>
          </div>

          {error ? <p className="status-message error">{error}</p> : null}

          <button
            className="full-button"
            type="button"
            onClick={handleAnalyze}
            disabled={isLoading}
          >
            {isLoading ? 'Analyzing leaf...' : 'Analyze plant health'}
          </button>
        </div>

        <div className="result-panel">
          <div className="panel-header">
            <div>
              <p className="section-kicker">Diagnosis</p>
              <h2>{formatDiseaseName(result?.prediction)}</h2>
            </div>
            <span className={result ? 'status-pill ready' : 'status-pill'}>
              {result ? 'Complete' : 'Ready'}
            </span>
          </div>

          <div className="confidence-box">
            <div className="confidence-top">
              <span>Confidence</span>
              <strong>{result ? `${confidence.toFixed(2)}%` : '--'}</strong>
            </div>
            <div className="meter" aria-hidden="true">
              <span style={{ width: `${result ? confidence : 0}%` }} />
            </div>
          </div>

          <div className="care-box">
            <p className="section-kicker">Recommended action</p>
            <p>
              {result?.treatment ||
                'Your care recommendation will appear here after the scan.'}
            </p>
          </div>

          <div className="health-grid">
            {healthChecks.map((item) => (
              <div className="mini-stat" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <aside className="tips-panel" aria-labelledby="tips-title">
          <p className="section-kicker">Photo quality</p>
          <h2 id="tips-title">Better inputs, better predictions</h2>
          <ul>
            {uploadTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </aside>
      </section>
    </main>
  )
}

export default App
