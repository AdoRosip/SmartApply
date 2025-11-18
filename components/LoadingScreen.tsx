interface LoadingScreenProps {
  stage: 'analyzing' | 'tailoring-cv' | 'tailoring-cover' | 'finalizing';
}

export default function LoadingScreen({ stage }: LoadingScreenProps) {
  const getStageInfo = () => {
    switch (stage) {
      case 'analyzing':
        return {
          icon: '🔍',
          title: 'Analyzing Job Description',
          description: 'Identifying key requirements and skills...',
          progress: 25,
        };
      case 'tailoring-cv':
        return {
          icon: '📝',
          title: 'Tailoring Your CV',
          description: 'Optimizing your experience to match the role...',
          progress: 50,
        };
      case 'tailoring-cover':
        return {
          icon: '✉️',
          title: 'Crafting Cover Letter',
          description: 'Creating a compelling introduction...',
          progress: 75,
        };
      case 'finalizing':
        return {
          icon: '✨',
          title: 'Finalizing Documents',
          description: 'Preparing your tailored application materials...',
          progress: 95,
        };
    }
  };

  const info = getStageInfo();

  return (
    <div className="loading-screen">
      <div className="loading-content">
        <div className="loading-icon">{info.icon}</div>
        <h1 className="loading-title">{info.title}</h1>
        <p className="loading-description">{info.description}</p>
        
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill" 
            style={{ width: `${info.progress}%` }}
          ></div>
        </div>
        <div className="progress-text">{info.progress}%</div>

        <div className="loading-tips">
          <p className="tip-label">💡 Quick Tip:</p>
          <p className="tip-text">
            {stage === 'analyzing' && 'Make sure your base CV highlights your most relevant experience'}
            {stage === 'tailoring-cv' && 'The AI is matching your skills to job requirements'}
            {stage === 'tailoring-cover' && 'Your cover letter will address the company directly'}
            {stage === 'finalizing' && 'Almost ready! You can download as .docx files'}
          </p>
        </div>

        <div className="loading-spinner-dots">
          <span className="dot"></span>
          <span className="dot"></span>
          <span className="dot"></span>
        </div>
      </div>
    </div>
  );
}
