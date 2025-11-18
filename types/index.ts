export interface FormData {
  name: string;
  companyName: string;
  jobTitle: string;
  jobDescription: string;
  baseCV: string;
  baseCoverLetter: string;
}

export interface TailoredDocuments {
  cv: string;
  coverLetter: string;
  cvFilename: string;
  coverLetterFilename: string;
}

export interface TailorRequest {
  name: string;
  companyName: string;
  jobTitle: string;
  jobDescription: string;
  baseCV: string;
  baseCoverLetter?: string;
}

export interface GenerateDocxRequest {
  content: string;
  filename: string;
  title: string;
}
