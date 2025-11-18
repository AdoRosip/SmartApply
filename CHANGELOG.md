# SmartApply - Changelog

## Version 0.2.0 - Enhanced MVP (Current)

### 🎉 New Features

#### Word Document Upload
- **File upload support** for .docx and .doc files
- Automatic text extraction using mammoth library
- Upload CV and Cover Letter as Word documents
- Fallback to manual text input if preferred
- Visual feedback showing uploaded filename

#### Local Storage Integration
- **Persistent storage** for base CV and Cover Letter
- Documents saved automatically to localStorage
- Data persists across browser sessions
- Name saved for future applications
- One-time document setup - reuse for multiple applications

#### Session Storage for Job Data
- Job-specific data (company, title, description) saved to sessionStorage
- Automatic clearing when browser session ends
- Faster resubmissions with same documents to different jobs
- "Reset Job Info" button to clear only job-specific fields

#### Enhanced User Experience
- **"Clear All Saved Data"** button for privacy
- Visual indicators showing which documents are loaded
- File upload status feedback
- OR divider between upload and text input options
- Improved button layout with better labeling

#### New API Endpoint
- `/api/parse-docx` - Parses uploaded Word documents
- Robust error handling for corrupted files
- Support for both .doc and .docx formats

### 🔧 Technical Improvements
- Added `lib/storage.ts` utility module for storage management
- Type-safe storage operations
- Better separation of concerns
- Enhanced CSS styling for file upload UI
- Improved form state management

### 📚 Documentation Updates
- Updated README with storage explanation
- Added data privacy section
- Updated QUICKSTART guide with new workflows
- Added troubleshooting for storage issues
- Updated project structure documentation

### 🔒 Privacy Enhancements
- All documents stored locally on user's device
- No database or server-side storage
- Clear data controls for user privacy
- Transparent storage policy documentation

---

## Version 0.1.0 - Initial MVP Release

### Features
- Basic form interface for CV and Cover Letter input
- OpenAI GPT-4o-mini integration for AI tailoring
- Text-based CV and Cover Letter input
- .docx document generation and download
- Responsive web design
- API endpoints for tailoring and document generation
- Environment configuration for OpenAI API key

### Tech Stack
- Next.js 14 with App Router
- TypeScript
- React 18
- OpenAI API
- docx library for document generation

---

## Roadmap

### Version 0.3.0 (Future)
- [ ] PDF export support
- [ ] Advanced document formatting templates
- [ ] Multiple CV/Cover Letter profiles
- [ ] Job application history tracking
- [ ] AI-powered job description analysis
- [ ] Skills gap identification

### Version 0.4.0 (Future)
- [ ] Batch processing for multiple applications
- [ ] Browser extension
- [ ] LinkedIn integration
- [ ] Export to multiple formats (PDF, HTML, Markdown)
- [ ] Custom AI prompt templates
- [ ] Interview preparation tips

### Long-term Ideas
- [ ] Cloud sync (optional, with user accounts)
- [ ] Collaborative features for career coaches
- [ ] Analytics on application success rates
- [ ] Industry-specific tailoring templates
- [ ] Multi-language support
