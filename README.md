# SmartApply - AI-Powered CV & Cover Letter Tailoring

An MVP web application that automatically tailors your CV and Cover Letter to specific job descriptions using AI.

## Features

- 📝 Simple form-based interface for inputting job details and base documents
- 📄 **Upload Word documents (.docx)** or paste plain text
- 💾 **Auto-save with localStorage** - your CV and Cover Letter are saved locally
- 🔄 **Session persistence** - job details saved during your browsing session
- 🤖 AI-powered document tailoring using OpenAI GPT-4o-mini
- 📄 Download tailored documents as .docx files
- 🎨 Clean, responsive design
- ⚡ Fast processing with real-time feedback
- 🔒 Privacy-focused - all data stored locally on your device

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Backend**: Next.js API Routes
- **AI**: OpenAI API (GPT-4o-mini)
- **Document Parsing**: mammoth (for .docx parsing)
- **Document Generation**: docx library
- **Storage**: Browser localStorage & sessionStorage
- **Styling**: CSS

## Prerequisites

- Node.js 18+ installed
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## Setup Instructions

### 1. Install Dependencies

```powershell
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```powershell
Copy-Item .env.example .env.local
```

Then edit `.env.local` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-proj-your-actual-api-key-here
```

### 3. Run the Development Server

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Use

1. **Enter Personal Information**
   - Your name (saved to localStorage)

2. **Upload or Paste Your Base Documents**
   - **Option A**: Upload your CV as a .docx file
   - **Option B**: Paste CV text directly
   - Same for Cover Letter (optional)
   - Documents are automatically saved locally for future use

3. **Enter Target Job Information**
   - Company name (saved to session)
   - Job title (saved to session)
   - Full job description (copy and paste)

4. **Generate Tailored Documents**
   - Click "Tailor My Documents"
   - Wait for AI processing (usually 10-30 seconds)

5. **Download Results**
   - View tailored documents on screen
   - Download each as a .docx file

6. **Data Management**
   - "Reset Job Info" - clears only job-specific fields
   - "Clear All Saved Data" - removes all locally stored documents and info

## Project Structure

```
SmartApply/
├── app/
│   ├── api/
│   │   ├── tailor/          # AI tailoring endpoint
│   │   │   └── route.ts
│   │   ├── generate-docx/   # Document generation endpoint
│   │   │   └── route.ts
│   │   └── parse-docx/      # Word document parser endpoint
│   │       └── route.ts
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main application page
├── lib/
│   └── storage.ts           # localStorage/sessionStorage utilities
├── .env.example             # Environment variable template
├── .gitignore
├── next.config.js
├── package.json
├── tsconfig.json
└── README.md
```

## API Endpoints

### POST `/api/tailor`

Tailors CV and Cover Letter to a specific job description.

**Request Body:**
```json
{
  "name": "John Doe",
  "companyName": "Google",
  "jobTitle": "Senior Software Engineer",
  "jobDescription": "Full job description...",
  "baseCV": "Your CV content...",
  "baseCoverLetter": "Your cover letter content..." // optional
}
```

**Response:**
```json
{
  "cv": "Tailored CV content...",
  "coverLetter": "Tailored cover letter content...",
  "cvFilename": "John_Doe_CV_Google_Senior_Software_Engineer.docx",
  "coverLetterFilename": "John_Doe_CoverLetter_Google_Senior_Software_Engineer.docx"
}
```

### POST `/api/parse-docx`

Parses a Word document and extracts text content.

**Request:** multipart/form-data with file field

**Response:**
```json
{
  "text": "Extracted text content...",
  "filename": "original-filename.docx"
}
```

### POST `/api/generate-docx`

Generates a downloadable .docx file from text content.

**Request Body:**
```json
{
  "content": "Document content...",
  "filename": "document.docx",
  "title": "Document Title"
}
```

**Response:** Binary .docx file download

## Cost Considerations

- This app uses OpenAI's GPT-4o-mini model
- Approximate cost: $0.01-0.03 per document tailoring request
- Monitor usage at [OpenAI Usage Dashboard](https://platform.openai.com/usage)

## Data Privacy & Storage

**Your data stays private:**
- **No database** - All personal documents stored locally in your browser
- **localStorage** - CV and Cover Letter saved on your device only
- **sessionStorage** - Job details cleared when you close the browser
- **No tracking** - No analytics or user tracking implemented
- **OpenAI API** - Job descriptions sent to OpenAI for processing (see their [privacy policy](https://openai.com/privacy))

**What's stored where:**
| Data | Storage Type | Persistence | Can be cleared |
|------|--------------|-------------|----------------|
| Base CV | localStorage | Permanent | Yes, "Clear All Saved Data" button |
| Base Cover Letter | localStorage | Permanent | Yes, "Clear All Saved Data" button |
| Your Name | localStorage | Permanent | Yes, "Clear All Saved Data" button |
| Company Name | sessionStorage | Until browser closed | Yes, auto-cleared or "Reset Job Info" |
| Job Title | sessionStorage | Until browser closed | Yes, auto-cleared or "Reset Job Info" |
| Job Description | sessionStorage | Until browser closed | Yes, auto-cleared or "Reset Job Info" |

**Note:** Never share your `.env.local` file or OpenAI API key publicly.

## Customization

### Change AI Model

Edit `app/api/tailor/route.ts` and modify the model parameter:

```typescript
const cvCompletion = await openai.chat.completions.create({
  model: 'gpt-4o', // or 'gpt-3.5-turbo' for cheaper option
  // ... rest of config
});
```

### Adjust Document Formatting

Edit `app/api/generate-docx/route.ts` to customize font size, spacing, etc.:

```typescript
new TextRun({
  text: para,
  size: 24, // 12pt font (size is in half-points)
  font: 'Arial', // Change font
})
```

### Modify Styling

Edit `app/globals.css` to change colors, layout, or add new styles.

## Troubleshooting

### "Cannot find module" errors
Run `npm install` to ensure all dependencies are installed.

### "Invalid API key" error
- Check that your `.env.local` file exists and contains a valid OpenAI API key
- Restart the development server after creating/modifying `.env.local`

### API timeout errors
- Job descriptions or CVs that are too long may timeout
- Consider breaking content into smaller chunks or increasing timeout limits

### File upload not working
- Ensure you're uploading .docx or .doc files only
- Check that the file isn't corrupted
- Try pasting the text manually as an alternative

### Data not persisting
- Check that your browser allows localStorage
- Private/Incognito mode may disable storage
- Clear browser cache and try again

## Future Enhancements (Beyond MVP)

- ~~PDF upload support for CV parsing~~ ✓ Word document upload implemented
- ~~User accounts and document history~~
- ~~LinkedIn profile import~~
- Advanced document formatting templates
- Batch processing for multiple job applications
- Browser extension for one-click tailoring
- Export to PDF format
- AI-powered job description analysis
- Skills gap identification
- Interview preparation tips based on job requirements

## License

MIT

## Contributing

This is an MVP project. Feel free to fork and enhance!

---

Built with ❤️ using Next.js and OpenAI
