'use client';

import { useState, useEffect } from 'react';
import { storage, sessionStorageUtil } from '@/lib/storage';
import { getActionableError, ErrorWithHelp } from '@/lib/errors';
import Toast from '@/components/Toast';
import ComparisonModal from '@/components/ComparisonModal';
import EmptyState from '@/components/EmptyState';
import FileUploadZone from '@/components/FileUploadZone';
import DocumentPreview from '@/components/DocumentPreview';
import LoadingScreen from '@/components/LoadingScreen';
import ResultsView from '@/components/ResultsView';

type WorkflowStep = 'form' | 'loading' | 'results';
type LoadingStage = 'analyzing' | 'tailoring-cv' | 'tailoring-cover' | 'finalizing';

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
  // Workflow state
  const [workflowStep, setWorkflowStep] = useState<WorkflowStep>('form');
  const [loadingStage, setLoadingStage] = useState<LoadingStage>('analyzing');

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
  const [error, setError] = useState<ErrorWithHelp | null>(null);
  
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    const savedCV = storage.getBaseCV();
    const savedCoverLetter = storage.getBaseCoverLetter();
    const savedName = storage.getUserName();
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

    if (name === 'name') {
      storage.setUserName(value);
    } else if (['companyName', 'jobTitle', 'jobDescription'].includes(name)) {
      const jobData = {
        companyName: name === 'companyName' ? value : formData.companyName,
        jobTitle: name === 'jobTitle' ? value : formData.jobTitle,
        jobDescription: name === 'jobDescription' ? value : formData.jobDescription,
      };
      sessionStorageUtil.setJobData(jobData.companyName, jobData.jobTitle, jobData.jobDescription);
    }
  };

  const handleFileUpload = async (
    file: File,
    type: 'cv' | 'coverLetter'
  ) => {
    const setUploading = type === 'cv' ? setUploadingCV : setUploadingCoverLetter;
    setUploading(true);
    setError(null);

    try {
      const formDataObj = new FormData();
      formDataObj.append('file', file);

      const response = await fetch('/api/parse-docx', {
        method: 'POST',
        body: formDataObj,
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
        setToast({ message: 'CV saved locally', type: 'success' });
      } else {
        setCoverLetterFile(uploadedFile);
        setFormData(prev => ({ ...prev, baseCoverLetter: data.text }));
        storage.setBaseCoverLetter(data.text, data.filename);
        setToast({ message: 'Cover Letter saved locally', type: 'success' });
      }
    } catch (err) {
      const actionableError = getActionableError(err);
      setError(actionableError);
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
      if (value.length > 50) {
        setToast({ message: 'CV saved locally', type: 'success' });
      }
    } else {
      setFormData(prev => ({ ...prev, baseCoverLetter: value }));
      setCoverLetterFile({ content: value, filename: 'CoverLetter.txt' });
      storage.setBaseCoverLetter(value, 'CoverLetter.txt');
      if (value.length > 50) {
        setToast({ message: 'Cover Letter saved locally', type: 'success' });
      }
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
      setWorkflowStep('form');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Move to loading screen
    setWorkflowStep('loading');

    try {
      // Stage 1: Analyzing
      setLoadingStage('analyzing');
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Stage 2: Tailoring CV
      setLoadingStage('tailoring-cv');
      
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

      // Stage 3: Tailoring Cover Letter
      setLoadingStage('tailoring-cover');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Stage 4: Finalizing
      setLoadingStage('finalizing');
      await new Promise(resolve => setTimeout(resolve, 600));

      setResults(data);
      setWorkflowStep('results');
      setToast({ message: 'Documents tailored successfully!', type: 'success' });
    } catch (err) {
      const actionableError = getActionableError(err);
      setError(actionableError);
      setWorkflowStep('form'); // Go back to form on error
      setToast({ message: actionableError.title, type: 'error' });
    }
  };

  const handleModify = () => {
    setWorkflowStep('form');
    setToast({ message: 'Edit your documents and resubmit when ready', type: 'info' });
  };

  const handleStartNew = () => {
    sessionStorageUtil.clearJobData();
    setFormData(prev => ({
      ...prev,
      companyName: '',
      jobTitle: '',
      jobDescription: '',
    }));
    setResults(null);
    setError(null);
    setWorkflowStep('form');
    setToast({ message: 'Ready for a new job application!', type: 'info' });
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

      setToast({ message: `${type === 'cv' ? 'CV' : 'Cover Letter'} downloaded successfully!`, type: 'success' });
    } catch (err) {
      const actionableError = getActionableError(err);
      setToast({ message: `Download failed: ${actionableError.message}`, type: 'error' });
    }
  };

  // Render loading screen
  if (workflowStep === 'loading') {
    return <LoadingScreen stage={loadingStage} />;
  }

  // Render results screen
  if (workflowStep === 'results' && results) {
    return (
      <>
        <ResultsView
          results={{
            tailoredCV: results.cv,
            tailoredCoverLetter: results.coverLetter,
          }}
          originalCV={formData.baseCV}
          originalCoverLetter={formData.baseCoverLetter}
          jobTitle={formData.jobTitle}
          companyName={formData.companyName}
          onModify={handleModify}
          onStartNew={handleStartNew}
          onDownload={downloadDocument}
          onCompare={() => setShowComparison(true)}
        />
        
        {showComparison && (
          <ComparisonModal
            originalCV={formData.baseCV}
            tailoredCV={results.cv}
            originalCoverLetter={formData.baseCoverLetter}
            tailoredCoverLetter={results.coverLetter}
            onClose={() => setShowComparison(false)}
          />
        )}

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </>
    );
  }

  // Render form screen
  return (
    <main className="container">
      <header className="header">
        <h1>📄 Smart CV & Cover Letter Tailor</h1>
        <p>AI-powered document tailoring for your dream job</p>
      </header>

      {error && (
        <div className="error-box">
          <h3>❌ {error.title}</h3>
          <p>{error.message}</p>
          {error.actionable.length > 0 && (
            <div className="error-actions">
              <h4>Try these steps:</h4>
              <ol>
                {error.actionable.map((action, index) => (
                  <li key={index}>{action}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="form">
        <section className="form-section">
          <h2>👤 Personal Information</h2>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="John Doe"
            />
            <p className="field-help">💾 Saved locally for future use</p>
          </div>
        </section>

        <section className="form-section">
          <h2>🎯 Job Details</h2>
          <div className="form-group">
            <label htmlFor="jobTitle">Job Title</label>
            <input
              type="text"
              id="jobTitle"
              name="jobTitle"
              value={formData.jobTitle}
              onChange={handleInputChange}
              required
              placeholder="Senior Software Engineer"
            />
          </div>

          <div className="form-group">
            <label htmlFor="companyName">Company Name</label>
            <input
              type="text"
              id="companyName"
              name="companyName"
              value={formData.companyName}
              onChange={handleInputChange}
              required
              placeholder="Tech Corp"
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
              rows={6}
              placeholder="Paste the complete job description here..."
            />
            <p className="field-help">🔄 Cleared when starting a new application</p>
          </div>
        </section>

        <section className="form-section">
          <h2>📄 Your Documents</h2>
          <p className="section-help">Upload or paste your base CV and Cover Letter</p>

          <div className="document-upload-section">
            <h3>CV / Resume</h3>
            {!cvFile ? (
              <>
                <FileUploadZone
                  onFileSelect={(file) => handleFileUpload(file, 'cv')}
                  isUploading={uploadingCV}
                  accept=".docx"
                  label="Drop your CV here or click to browse"
                />
                <div className="divider">
                  <span>OR</span>
                </div>
                <textarea
                  value={formData.baseCV}
                  onChange={(e) => handleTextInput(e, 'cv')}
                  placeholder="Paste your CV text here..."
                  rows={6}
                  className="text-input"
                />
              </>
            ) : (
              <DocumentPreview
                filename={cvFile.filename}
                content={cvFile.content}
                onRemove={() => {
                  setCvFile(null);
                  setFormData(prev => ({ ...prev, baseCV: '' }));
                  storage.clearBaseDocuments();
                }}
              />
            )}
          </div>

          <div className="document-upload-section">
            <h3>Cover Letter</h3>
            {!coverLetterFile ? (
              <>
                <FileUploadZone
                  onFileSelect={(file) => handleFileUpload(file, 'coverLetter')}
                  isUploading={uploadingCoverLetter}
                  accept=".docx"
                  label="Drop your Cover Letter here or click to browse"
                />
                <div className="divider">
                  <span>OR</span>
                </div>
                <textarea
                  value={formData.baseCoverLetter}
                  onChange={(e) => handleTextInput(e, 'coverLetter')}
                  placeholder="Paste your cover letter text here..."
                  rows={6}
                  className="text-input"
                />
              </>
            ) : (
              <DocumentPreview
                filename={coverLetterFile.filename}
                content={coverLetterFile.content}
                onRemove={() => {
                  setCoverLetterFile(null);
                  setFormData(prev => ({ ...prev, baseCoverLetter: '' }));
                  storage.clearBaseDocuments();
                }}
              />
            )}
          </div>

          {(cvFile || coverLetterFile) && (
            <div style={{ marginTop: '1rem' }}>
              <button
                type="button"
                onClick={clearStoredData}
                className="btn-danger"
              >
                🗑️ Clear All Saved Documents
              </button>
            </div>
          )}
        </section>

        <button
          type="submit"
          className="submit-btn"
          disabled={!formData.baseCV || !formData.baseCoverLetter}
        >
          ✨ Tailor Documents
        </button>
      </form>

      {showComparison && results && (
        <ComparisonModal
          originalCV={formData.baseCV}
          tailoredCV={results.cv}
          originalCoverLetter={formData.baseCoverLetter}
          tailoredCoverLetter={results.coverLetter}
          onClose={() => setShowComparison(false)}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </main>
  );
}
