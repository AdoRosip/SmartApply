interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalCV: string;
  tailoredCV: string;
  originalCoverLetter?: string;
  tailoredCoverLetter?: string;
  activeTab: 'cv' | 'coverLetter';
  onTabChange: (tab: 'cv' | 'coverLetter') => void;
}

export default function ComparisonModal({
  isOpen,
  onClose,
  originalCV,
  tailoredCV,
  originalCoverLetter,
  tailoredCoverLetter,
  activeTab,
  onTabChange,
}: ComparisonModalProps) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📊 Compare Versions</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        {originalCoverLetter && tailoredCoverLetter && (
          <div className="modal-tabs">
            <button
              className={`modal-tab ${activeTab === 'cv' ? 'active' : ''}`}
              onClick={() => onTabChange('cv')}
            >
              CV
            </button>
            <button
              className={`modal-tab ${activeTab === 'coverLetter' ? 'active' : ''}`}
              onClick={() => onTabChange('coverLetter')}
            >
              Cover Letter
            </button>
          </div>
        )}

        <div className="comparison-container">
          <div className="comparison-column">
            <h3>📄 Original</h3>
            <div className="comparison-content">
              {activeTab === 'cv' ? originalCV : originalCoverLetter}
            </div>
          </div>
          <div className="comparison-divider"></div>
          <div className="comparison-column">
            <h3>✨ Tailored</h3>
            <div className="comparison-content">
              {activeTab === 'cv' ? tailoredCV : tailoredCoverLetter}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
