'use client';

import { useState, useEffect } from 'react';
import { storage, sessionStorageUtil } from '@/lib/storage';

interface FormData {
  name: string;
  companyName: string;
  jobTitle: string;
  jobDescription: string;
  baseCV: string;
  baseCoverLetter: string;
}

interface UploadedFile {
  content: string;
  filename: string;
}

interface TailoredDocuments {
  cv: string;
  coverLetter: string;
  cvFilename: string;
  coverLetterFilename: string;
}

export default function Home() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    companyName: '',
    jobTitle: '',
    jobDescription: '',
    baseCV: '',
    baseCoverLetter: '',
  });

  const [cvFile, setCvFile] = useState<UploadedFile | null>(null);
  const [coverLetterFile, setCoverLetterFile] = useState<UploadedFile | null>(null);
  const [uploadingCV, setUploadingCV] = useState(false);
  const [uploadingCoverLetter, setUploadingCoverLetter] = useState(false);

  const [results, setResults] = useState<TailoredDocuments | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load saved data on mount
  useEffect(() => {
    // Load base documents from localStorage
    const savedCV = storage.getBaseCV();
    const savedCoverLetter = storage.getBaseCoverLetter();
    const savedName = storage.getUserName();

    // Load job data from sessionStorage
    const savedJobData = sessionStorageUtil.getJobData();

    setFormData(prev => ({
      ...prev,
      name: savedName || '',
      companyName: savedJobData?.companyName || '',
      jobTitle: savedJobData?.jobTitle || '',
      jobDescription: savedJobData?.jobDescription || '',
      baseCV: savedCV?.content || '',
      baseCoverLetter: savedCoverLetter?.content || '',
    }));

    if (savedCV) {
      setCvFile({ content: savedCV.content, filename: savedCV.filename });
    }
    if (savedCoverLetter) {
      setCoverLetterFile({ content: savedCoverLetter.content, filename: savedCoverLetter.filename });
    }
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Save to appropriate storage
    if (name === 'name') {
      storage.setUserName(value);
    } else if (['companyName', 'jobTitle', 'jobDescription'].includes(name)) {
      // Update session storage for job-specific data
      const jobData = {
        companyName: name === 'companyName' ? value : formData.companyName,
        jobTitle: name === 'jobTitle' ? value : formData.jobTitle,
        jobDescription: name === 'jobDescription' ? value : formData.jobDescription,
      };
      sessionStorageUtil.setJobData(jobData.companyName, jobData.jobTitle, jobData.jobDescription);
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'cv' | 'coverLetter'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const setUploading = type === 'cv' ? setUploadingCV : setUploadingCoverLetter;
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/parse-docx', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to parse document');
      }

      const data = await response.json();
      const uploadedFile: UploadedFile = {
        content: data.text,
        filename: data.filename,
      };

      if (type === 'cv') {
        setCvFile(uploadedFile);
        setFormData(prev => ({ ...prev, baseCV: data.text }));
        storage.setBaseCV(data.text, data.filename);
      } else {
        setCoverLetterFile(uploadedFile);
        setFormData(prev => ({ ...prev, baseCoverLetter: data.text }));
        storage.setBaseCoverLetter(data.text, data.filename);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleTextInput = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
    type: 'cv' | 'coverLetter'
  ) => {
    const { value } = e.target;
    
    if (type === 'cv') {
      setFormData(prev => ({ ...prev, baseCV: value }));
      setCvFile({ content: value, filename: 'CV.txt' });
      storage.setBaseCV(value, 'CV.txt');
    } else {
      setFormData(prev => ({ ...prev, baseCoverLetter: value }));
      setCoverLetterFile({ content: value, filename: 'CoverLetter.txt' });
      storage.setBaseCoverLetter(value, 'CoverLetter.txt');
    }
  };

  const clearStoredData = () => {
    if (confirm('Are you sure you want to clear all saved documents? This cannot be undone.')) {
      storage.clearBaseDocuments();
      sessionStorageUtil.clearJobData();
      setCvFile(null);
      setCoverLetterFile(null);
      setFormData({
        name: '',
        companyName: '',
        jobTitle: '',
        jobDescription: '',
        baseCV: '',
        baseCoverLetter: '',
      });
      setResults(null);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch('/api/tailor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to tailor documents');
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    sessionStorageUtil.clearJobData();
    setFormData(prev => ({
      ...prev,
      companyName: '',
      jobTitle: '',
      jobDescription: '',
    }));
    setResults(null);
    setError(null);
  };

  const downloadDocument = async (type: 'cv' | 'coverLetter') => {
    if (!results) return;

    try {
      const response = await fetch('/api/generate-docx', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: type === 'cv' ? results.cv : results.coverLetter,
          filename: type === 'cv' ? results.cvFilename : results.coverLetterFilename,
          title: type === 'cv' ? 'Tailored CV' : 'Tailored Cover Letter',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate document');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = type === 'cv' ? results.cvFilename : results.coverLetterFilename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      alert('Failed to download document');
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>SmartApply</h1>
        <p>AI-Powered CV and Cover Letter Tailoring</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-section">
          <h2>Personal Information</h2>
          <div className="form-group">
            <label htmlFor="name">Your Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="John Doe"
            />
          </div>
        </div>

        <div className="form-section">
          <h2>Target Job Information</h2>
          <div className="form-group">
            <label htmlFor="companyName">Company Name</label>
            <input
              type="text"
              id="companyName"
              name="companyName"
              value={formData.companyName}
              onChange={handleInputChange}
              required
              placeholder="e.g., Google"
            />
          </div>
          <div className="form-group">
            <label htmlFor="jobTitle">Job Title</label>
            <input
              type="text"
              id="jobTitle"
              name="jobTitle"
              value={formData.jobTitle}
              onChange={handleInputChange}
              required
              placeholder="e.g., Senior Software Engineer"
            />
          </div>
          <div className="form-group">
            <label htmlFor="jobDescription">Job Description</label>
            <textarea
              id="jobDescription"
              name="jobDescription"
              value={formData.jobDescription}
              onChange={handleInputChange}
              required
              rows={8}
              placeholder="Paste the full job description here..."
            />
          </div>
        </div>

        <div className="form-section">
          <h2>Your Documents</h2>
          
          <div className="form-group">
            <label htmlFor="cvFile">
              Base CV
              <span className="file-info"> (Upload .docx or paste text)</span>
            </label>
            <div className="file-upload-container">
              <input
                type="file"
                id="cvFile"
                accept=".doc,.docx"
                onChange={(e) => handleFileUpload(e, 'cv')}
                disabled={uploadingCV}
                className="file-input"
              />
              <label htmlFor="cvFile" className="file-input-label">
                {uploadingCV ? '📄 Uploading...' : cvFile ? `📄 ${cvFile.filename}` : '📁 Choose .docx file'}
              </label>
            </div>
            <div className="text-or-divider">
              <span>OR</span>
            </div>
            <textarea
              id="baseCV"
              name="baseCV"
              value={formData.baseCV}
              onChange={(e) => handleTextInput(e, 'cv')}
              required={!cvFile}
              rows={8}
              placeholder="Paste your base CV content here..."
              className={cvFile ? 'has-file' : ''}
            />
            {cvFile && (
              <div className="file-badge">
                ✓ Loaded from: {cvFile.filename}
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="coverLetterFile">
              Base Cover Letter
              <span className="optional-badge">(Optional)</span>
              <span className="file-info"> - Upload .docx or paste text</span>
            </label>
            <div className="file-upload-container">
              <input
                type="file"
                id="coverLetterFile"
                accept=".doc,.docx"
                onChange={(e) => handleFileUpload(e, 'coverLetter')}
                disabled={uploadingCoverLetter}
                className="file-input"
              />
              <label htmlFor="coverLetterFile" className="file-input-label">
                {uploadingCoverLetter ? '📄 Uploading...' : coverLetterFile ? `📄 ${coverLetterFile.filename}` : '📁 Choose .docx file'}
              </label>
            </div>
            <div className="text-or-divider">
              <span>OR</span>
            </div>
            <textarea
              id="baseCoverLetter"
              name="baseCoverLetter"
              value={formData.baseCoverLetter}
              onChange={(e) => handleTextInput(e, 'coverLetter')}
              rows={6}
              placeholder="Paste your base cover letter here (optional)..."
              className={coverLetterFile ? 'has-file' : ''}
            />
            {coverLetterFile && (
              <div className="file-badge">
                ✓ Loaded from: {coverLetterFile.filename}
              </div>
            )}
          </div>
        </div>

        <div className="button-group">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Tailoring Documents...' : 'Tailor My Documents'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleReset}>
            Reset Job Info
          </button>
          <button type="button" className="btn btn-danger" onClick={clearStoredData}>
            Clear All Saved Data
          </button>
        </div>

        {error && <div className="error">{error}</div>}
      </form>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>AI is tailoring your documents... This may take a moment.</p>
        </div>
      )}

      {results && (
        <div className="results-section">
          <h2>✨ Your Tailored Documents</h2>

          <div className="document-card">
            <h3>
              Tailored CV
              <button
                className="btn-download"
                onClick={() => downloadDocument('cv')}
              >
                📥 Download as .docx
              </button>
            </h3>
            <div className="document-content">{results.cv}</div>
          </div>

          {results.coverLetter && (
            <div className="document-card">
              <h3>
                Tailored Cover Letter
                <button
                  className="btn-download"
                  onClick={() => downloadDocument('coverLetter')}
                >
                  📥 Download as .docx
                </button>
              </h3>
              <div className="document-content">{results.coverLetter}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
