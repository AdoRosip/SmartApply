// Storage keys
const STORAGE_KEYS = {
  BASE_CV: 'smartapply_base_cv',
  BASE_CV_FILENAME: 'smartapply_base_cv_filename',
  BASE_COVER_LETTER: 'smartapply_base_cover_letter',
  BASE_COVER_LETTER_FILENAME: 'smartapply_base_cover_letter_filename',
  USER_NAME: 'smartapply_user_name',
} as const;

const SESSION_KEYS = {
  COMPANY_NAME: 'smartapply_company_name',
  JOB_TITLE: 'smartapply_job_title',
  JOB_DESCRIPTION: 'smartapply_job_description',
} as const;

// LocalStorage utilities (for persistent data like CV/Cover Letter)
export const storage = {
  setBaseCV: (content: string, filename: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.BASE_CV, content);
      localStorage.setItem(STORAGE_KEYS.BASE_CV_FILENAME, filename);
    }
  },
  
  getBaseCV: (): { content: string; filename: string } | null => {
    if (typeof window === 'undefined') return null;
    const content = localStorage.getItem(STORAGE_KEYS.BASE_CV);
    const filename = localStorage.getItem(STORAGE_KEYS.BASE_CV_FILENAME);
    return content ? { content, filename: filename || 'CV.docx' } : null;
  },
  
  setBaseCoverLetter: (content: string, filename: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.BASE_COVER_LETTER, content);
      localStorage.setItem(STORAGE_KEYS.BASE_COVER_LETTER_FILENAME, filename);
    }
  },
  
  getBaseCoverLetter: (): { content: string; filename: string } | null => {
    if (typeof window === 'undefined') return null;
    const content = localStorage.getItem(STORAGE_KEYS.BASE_COVER_LETTER);
    const filename = localStorage.getItem(STORAGE_KEYS.BASE_COVER_LETTER_FILENAME);
    return content ? { content, filename: filename || 'CoverLetter.docx' } : null;
  },
  
  setUserName: (name: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.USER_NAME, name);
    }
  },
  
  getUserName: (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEYS.USER_NAME);
  },
  
  clearBaseDocuments: () => {
    if (typeof window !== 'undefined') {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
    }
  },
};

// SessionStorage utilities (for temporary job-specific data)
export const sessionStorageUtil = {
  setJobData: (companyName: string, jobTitle: string, jobDescription: string) => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(SESSION_KEYS.COMPANY_NAME, companyName);
      sessionStorage.setItem(SESSION_KEYS.JOB_TITLE, jobTitle);
      sessionStorage.setItem(SESSION_KEYS.JOB_DESCRIPTION, jobDescription);
    }
  },
  
  getJobData: (): { companyName: string; jobTitle: string; jobDescription: string } | null => {
    if (typeof window === 'undefined') return null;
    const companyName = sessionStorage.getItem(SESSION_KEYS.COMPANY_NAME);
    const jobTitle = sessionStorage.getItem(SESSION_KEYS.JOB_TITLE);
    const jobDescription = sessionStorage.getItem(SESSION_KEYS.JOB_DESCRIPTION);
    
    if (!companyName && !jobTitle && !jobDescription) return null;
    
    return {
      companyName: companyName || '',
      jobTitle: jobTitle || '',
      jobDescription: jobDescription || '',
    };
  },
  
  clearJobData: () => {
    if (typeof window !== 'undefined') {
      Object.values(SESSION_KEYS).forEach(key => {
        sessionStorage.removeItem(key);
      });
    }
  },
};
