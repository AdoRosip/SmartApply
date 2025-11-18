import ComparisonModal from './ComparisonModal';
import { useState } from 'react';

interface TailoredDocuments {
  cv: string;
  coverLetter: string;
  cvFilename: string;
  coverLetterFilename: string;
}

interface ResultsViewProps {
  results: TailoredDocuments;
  originalCV: string;
  originalCoverLetter: string;
  jobTitle: string;
  companyName: string;
  onModify: () => void;
  onStartNew: () => void;
  onDownload: (type: 'cv' | 'coverLetter') => void;
}

export default function ResultsView({
  results,
  originalCV,
  originalCoverLetter,
  jobTitle,
  companyName,
  onModify,
  onStartNew,
  onDownload,
}: ResultsViewProps) {
  const [showComparison, setShowComparison] = useState(false);
  const [activeTab, setActiveTab] = useState<'cv' | 'coverLetter'>('cv');

  const currentDocument = activeTab === 'cv' ? results.cv : results.coverLetter;
  const currentOriginal = activeTab === 'cv' ? originalCV : originalCoverLetter;

  return (
    <div className="results-view">
      <div className="results-view-header">
        <div className="results-header-content">
          <div className="success-badge">✓ Success</div>
          <h1>Your Documents Are Ready!</h1>
          <p className="results-subtitle">
            Tailored for <strong>{jobTitle}</strong> at <strong>{companyName}</strong>
          </p>
        </div>
        
        <div className="results-header-actions">
          <button className="btn btn-secondary" onClick={onModify}>
            ← Modify Application
          </button>
          <button className="btn btn-outline" onClick={onStartNew}>
            🆕 Start New Application
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="results-tabs">
        <button
          className={`tab-button ${activeTab === 'cv' ? 'active' : ''}`}
          onClick={() => setActiveTab('cv')}
        >
          <span className="tab-icon">📋</span>
          CV / Resume
        </button>
        <button
          className={`tab-button ${activeTab === 'coverLetter' ? 'active' : ''}`}
          onClick={() => setActiveTab('coverLetter')}
        >
          <span className="tab-icon">✉️</span>
          Cover Letter
        </button>
      </div>

      {/* Document Content */}
      <div className="results-document-view">
        <div className="document-card">
          <div className="document-card-header">
            <h3>
              <span className="doc-icon">{activeTab === 'cv' ? '📋' : '✉️'}</span>
              Tailored {activeTab === 'cv' ? 'CV' : 'Cover Letter'}
            </h3>
            <div className="document-header-actions">
              <button 
                className="btn btn-primary"
                onClick={() => setShowComparison(true)}
              >
                📊 Compare Original vs Tailored
              </button>
              <button 
                className="btn btn-success"
                onClick={() => onDownload(activeTab)}
              >
                📥 Download {activeTab === 'cv' ? 'CV' : 'Cover Letter'}
              </button>
            </div>
          </div>
          <div className="document-content">{currentDocument}</div>
        </div>
      </div>

      <div className="results-footer">
        <div className="next-steps-card">
          <h3>📋 Next Steps</h3>
          <ul>
            <li>Download your tailored documents using the buttons above</li>
            <li>Review the content in Microsoft Word and make any final adjustments</li>
            <li>Save copies for your records</li>
            <li>Submit your application with confidence!</li>
          </ul>
        </div>
      </div>

      <ComparisonModal
        isOpen={showComparison}
        onClose={() => setShowComparison(false)}
        originalCV={originalCV}
        tailoredCV={results.cv}
        originalCoverLetter={originalCoverLetter || undefined}
        tailoredCoverLetter={results.coverLetter || undefined}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    </div>
  );
}
