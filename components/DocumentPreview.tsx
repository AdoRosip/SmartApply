interface DocumentPreviewProps {
  content: string;
  filename: string;
  type: 'cv' | 'coverLetter';
  onEdit: (content: string) => void;
}

export default function DocumentPreview({
  content,
  filename,
  type,
  onEdit,
}: DocumentPreviewProps) {
  const wordCount = content.split(/\s+/).filter(Boolean).length;
  const charCount = content.length;
  const lines = content.split('\n').length;

  return (
    <div className="document-preview-card">
      <div className="preview-header">
        <div className="preview-title">
          <span className="preview-icon">
            {type === 'cv' ? '📋' : '✉️'}
          </span>
          <div>
            <h4>{type === 'cv' ? 'Your CV' : 'Your Cover Letter'}</h4>
            <p className="preview-filename">{filename}</p>
          </div>
        </div>
        <div className="preview-stats">
          <span className="stat">
            <strong>{wordCount}</strong> words
          </span>
          <span className="stat-divider">•</span>
          <span className="stat">
            <strong>{charCount}</strong> chars
          </span>
          <span className="stat-divider">•</span>
          <span className="stat">
            <strong>{lines}</strong> lines
          </span>
        </div>
      </div>
      <div className="preview-content">
        {content.substring(0, 300)}
        {content.length > 300 && '...'}
      </div>
      <div className="preview-footer">
        <button
          className="btn-preview-expand"
          onClick={() => {
            // Could open a modal to view full content
            alert('Full preview coming soon!');
          }}
        >
          View Full Document
        </button>
      </div>
    </div>
  );
}
