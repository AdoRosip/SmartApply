# 🚀 Installation & Setup Instructions

## ⚠️ IMPORTANT: Install Dependencies First!

The TypeScript errors you see are normal - they'll disappear after installing dependencies.

---

## 📋 Step-by-Step Setup

### Step 1: Install Dependencies

```powershell
npm install
```

This will install:
- `next` - Next.js framework
- `react` & `react-dom` - React library
- `openai` - OpenAI API client
- `docx` - Word document generation
- `mammoth` - Word document parsing (NEW!)
- TypeScript and related types

**Expected time**: 1-3 minutes

---

### Step 2: Create Environment File

```powershell
# Copy the example file
Copy-Item .env.example .env.local
```

Then edit `.env.local` and add your OpenAI API key:

```env
OPENAI_API_KEY=sk-proj-your-actual-key-here
```

**Get your API key**: https://platform.openai.com/api-keys

---

### Step 3: Start Development Server

```powershell
npm run dev
```

**Expected output**:
```
> smartapply@0.1.0 dev
> next dev

  ▲ Next.js 14.x.x
  - Local:        http://localhost:3000
  - Ready in XXXms
```

---

### Step 4: Open in Browser

Navigate to: **http://localhost:3000**

---

## 🎯 Quick Start Script (Automated)

Alternatively, use the automated setup script:

```powershell
.\setup.ps1
```

This will:
1. ✅ Check Node.js installation
2. ✅ Install all dependencies
3. ✅ Create .env.local file
4. ✅ Prompt you to add API key

---

## ✅ Verify Installation

### 1. Check Dependencies Installed
```powershell
npm list --depth=0
```

You should see:
- ✅ next@14.x.x
- ✅ react@18.x.x
- ✅ openai@4.x.x
- ✅ docx@8.x.x
- ✅ mammoth@1.x.x

### 2. Check Environment File
```powershell
Test-Path .env.local
```

Should return: `True`

### 3. Test Development Server
```powershell
npm run dev
```

Should start without errors.

---

## 🐛 Troubleshooting

### Error: "Cannot find module 'mammoth'"
**Solution**: Run `npm install` again

### Error: "OPENAI_API_KEY is not defined"
**Solution**: 
1. Ensure `.env.local` exists in root directory
2. Check that it contains: `OPENAI_API_KEY=sk-proj-...`
3. Restart the development server

### Error: "Port 3000 already in use"
**Solution**: 
```powershell
# Use a different port
npm run dev -- -p 3001
```
Then open: http://localhost:3001

### Error: "Node.js not found"
**Solution**: Install Node.js 18+ from https://nodejs.org

### TypeScript errors in VS Code
**Solution**: 
1. Run `npm install` first
2. Restart VS Code
3. Wait for TypeScript server to load
4. Errors should disappear

---

## 📦 What Gets Installed?

### Production Dependencies
| Package | Version | Purpose | Size |
|---------|---------|---------|------|
| next | ^14.0.0 | Web framework | ~15MB |
| react | ^18.2.0 | UI library | ~2MB |
| react-dom | ^18.2.0 | React DOM rendering | ~3MB |
| openai | ^4.20.0 | OpenAI API client | ~5MB |
| docx | ^8.5.0 | Word document generation | ~2MB |
| mammoth | ^1.6.0 | Word document parsing | ~1MB |

### Development Dependencies
| Package | Version | Purpose |
|---------|---------|---------|
| typescript | ^5.0.0 | TypeScript compiler |
| @types/node | ^20.0.0 | Node.js types |
| @types/react | ^18.2.0 | React types |
| @types/react-dom | ^18.2.0 | React DOM types |
| eslint | ^8.0.0 | Code linting |
| eslint-config-next | ^14.0.0 | Next.js ESLint config |

**Total installed size**: ~35-40MB

---

## 🔄 Update Instructions (v0.1.0 → v0.2.0)

If you already have v0.1.0 installed:

```powershell
# Install new dependency
npm install

# Dependencies are already in package.json
# No additional steps needed!

# Restart dev server
npm run dev
```

---

## 🎓 First Time Using This?

### Test the Application

1. **Start the server**:
   ```powershell
   npm run dev
   ```

2. **Open http://localhost:3000**

3. **Test file upload**:
   - Click "Choose .docx file" under Base CV
   - Upload a Word document
   - Should see: "✓ Loaded from: filename.docx"

4. **Test text input**:
   - Or paste text directly into textarea
   - Text is auto-saved to localStorage

5. **Fill in job details**:
   - Company name: "Test Corp"
   - Job title: "Software Engineer"
   - Job description: Any text

6. **Click "Tailor My Documents"**
   - Should process in 10-30 seconds
   - Results appear below
   - Download buttons appear

7. **Test persistence**:
   - Refresh the page
   - Your CV should still be there! ✅
   - Job details should still be there! ✅

---

## 📝 Next Steps After Installation

1. ✅ Upload or paste your real CV
2. ✅ Upload or paste your Cover Letter (optional)
3. ✅ Enter your name
4. ✅ Find a job posting
5. ✅ Copy job description
6. ✅ Tailor your documents
7. ✅ Download and apply!

---

## 🆘 Still Having Issues?

1. **Delete node_modules and reinstall**:
   ```powershell
   Remove-Item -Recurse -Force node_modules
   npm install
   ```

2. **Check Node.js version**:
   ```powershell
   node --version
   ```
   Should be v18.0.0 or higher

3. **Clear npm cache**:
   ```powershell
   npm cache clean --force
   npm install
   ```

4. **Check for port conflicts**:
   ```powershell
   # Find what's using port 3000
   netstat -ano | findstr :3000
   ```

---

## ✨ You're Ready!

Once installed, you can:
- ✅ Upload Word documents
- ✅ Auto-save your documents locally
- ✅ Tailor CVs for any job
- ✅ Generate professional .docx files
- ✅ Reuse documents for multiple applications

**Happy job hunting!** 🎯

---

**Need Help?**
- 📖 See `README.md` for full documentation
- ⚡ See `QUICKSTART.md` for quick reference
- 🆕 See `ENHANCEMENTS.md` for what's new in v0.2.0
