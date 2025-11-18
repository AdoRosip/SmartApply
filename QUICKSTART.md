# SmartApply - Quick Reference Guide

## 🚀 Quick Start

### First Time Setup
```powershell
# Option 1: Use setup script (recommended)
.\setup.ps1

# Option 2: Manual setup
npm install
Copy-Item .env.example .env.local
# Then edit .env.local with your OpenAI API key
```

### Run the App
```powershell
npm run dev
```
Visit: http://localhost:3000

## 📁 Project Structure

```
SmartApply/
├── app/
│   ├── api/
│   │   ├── tailor/route.ts          # AI tailoring endpoint
│   │   ├── generate-docx/route.ts   # .docx generation
│   │   └── parse-docx/route.ts      # .docx parsing/upload
│   ├── page.tsx                      # Main UI component
│   ├── layout.tsx                    # App layout
│   └── globals.css                   # Styles
├── lib/
│   └── storage.ts                    # localStorage/sessionStorage utils
├── types/
│   └── index.ts                      # TypeScript types
├── .env.local                        # Your API keys (create this!)
├── package.json
└── README.md
```

## 🔑 Environment Variables

Create `.env.local` in the root directory:
```
OPENAI_API_KEY=sk-proj-...your-key-here...
```

Get your key: https://platform.openai.com/api-keys

## 🎯 Key Components

### Frontend (`app/page.tsx`)
- Form for user input
- **File upload handlers** for .docx documents
- **localStorage integration** for CV/Cover Letter persistence
- **sessionStorage** for job-specific data
- Loading states
- Results display
- Document download handlers

### Storage Utilities (`lib/storage.ts`)
- localStorage management for base documents
- sessionStorage management for job data
- Clear data functions

### AI Tailoring API (`app/api/tailor/route.ts`)
- Receives form data
- Constructs prompts for OpenAI
- Returns tailored CV and Cover Letter
- Generates filenames

### Document Parser API (`app/api/parse-docx/route.ts`)
- Accepts .docx file uploads
- Extracts text content using mammoth
- Returns parsed text

### Document Generator (`app/api/generate-docx/route.ts`)
- Converts text to .docx format
- Handles file downloads
- Basic formatting

## 🛠️ Common Tasks

### Change AI Model
Edit `app/api/tailor/route.ts`:
```typescript
model: 'gpt-4o-mini'  // Change to 'gpt-4o' or 'gpt-3.5-turbo'
```

### Adjust Styling
Edit `app/globals.css` - all styles are in one file

### Modify Document Format
Edit `app/api/generate-docx/route.ts` - adjust font, spacing, etc.

### Add Form Fields
1. Update `types/index.ts` - add to `FormData` interface
2. Update `app/page.tsx` - add form input
3. Update `app/api/tailor/route.ts` - use new field in prompt

## 💡 Tips

- **Cost**: ~$0.01-0.03 per tailoring request (using gpt-4o-mini)
- **Speed**: Usually 10-30 seconds for both documents
- **Input**: Upload .docx files OR paste plain text
- **Output**: Basic .docx formatting - import to Word for advanced formatting
- **Storage**: Documents saved locally - no need to re-upload each time
- **Privacy**: All data stays in your browser (except API calls to OpenAI)
- **Session**: Job details clear when you close browser, base docs persist

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Module not found | Run `npm install` |
| Invalid API key | Check `.env.local` file exists and has correct key |
| API timeout | Reduce input length or switch to faster model |
| Port 3000 in use | Use `npm run dev -- -p 3001` for different port |
| File upload fails | Ensure .docx format; try pasting text instead |
| Data not saving | Check browser allows localStorage; disable incognito mode |

## 📦 NPM Scripts

```powershell
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## 🎨 Customization Ideas

- Add more form fields (phone, address, etc.)
- Implement document templates
- Add PDF export option
- ~~Save/load draft applications~~ ✓ Already implemented with localStorage
- Multiple language support
- Batch processing for multiple jobs
- Cloud sync for documents (requires backend)
- Chrome extension for scraping job descriptions

## 📊 API Costs (OpenAI)

| Model | Input | Output | Avg Cost per Request |
|-------|--------|---------|---------------------|
| gpt-4o-mini | $0.150/1M tokens | $0.600/1M tokens | $0.01-0.03 |
| gpt-3.5-turbo | $0.500/1M tokens | $1.500/1M tokens | $0.03-0.08 |
| gpt-4o | $2.50/1M tokens | $10.00/1M tokens | $0.10-0.30 |

## 🔒 Security Notes

- Never commit `.env.local` to Git
- Keep API keys private
- Consider rate limiting for production
- Input validation is basic - enhance for production use

## 📝 Example Usage

1. **Prepare Your Documents**
   - **Option A**: Upload your CV.docx file directly
   - **Option B**: Open your CV in any text editor, copy all text
   - Same for cover letter (optional)

2. **Find a Job Posting**
   - Copy the entire job description
   - Note company name and job title

3. **Use SmartApply**
   - Upload/paste your CV (saves automatically)
   - Upload/paste cover letter if you have one (saves automatically)
   - Fill in name (saves for future)
   - Fill in company, job title, description
   - Click "Tailor My Documents"
   - Wait for AI processing
   - Review results
   - Download .docx files
   - Open in Microsoft Word for final touches

4. **Next Application**
   - Your CV and Cover Letter are already loaded!
   - Just change the company/job/description
   - Click "Tailor My Documents" again
   - Much faster for subsequent applications

## 🤝 Support

- Issues? Check the main README.md
- Need OpenAI help? https://platform.openai.com/docs
- Next.js questions? https://nextjs.org/docs

---

Happy job hunting! 🎯
