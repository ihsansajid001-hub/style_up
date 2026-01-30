# 🚀 Push StyleUp Project to GitHub

## Prerequisites
1. ✅ Git installed on your system
2. ✅ GitHub account created
3. ✅ GitHub repository created (or will create one)

## Quick Start (Easiest Method)

### Step 1: Run the Setup Script
```bash
SETUP_GITHUB.bat
```

This will:
- Initialize Git repository
- Create .gitignore file
- Add all files
- Create initial commit
- Guide you through GitHub setup

### Step 2: Create GitHub Repository
1. Go to https://github.com/new
2. Repository name: `styleup` (or your choice)
3. Description: "StyleUp - E-commerce Platform"
4. Choose: **Private** or **Public**
5. **DO NOT** initialize with README, .gitignore, or license
6. Click "Create repository"

### Step 3: Push to GitHub
Copy the commands from GitHub and run them, OR use:
```bash
PUSH_TO_GITHUB.bat
```

## Manual Method (Step by Step)

### 1. Initialize Git Repository
```bash
git init
```

### 2. Configure Git (First Time Only)
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### 3. Add All Files
```bash
git add .
```

### 4. Create Initial Commit
```bash
git commit -m "Initial commit: StyleUp E-commerce Platform"
```

### 5. Add Remote Repository
Replace `YOUR_USERNAME` with your GitHub username:
```bash
git remote add origin https://github.com/YOUR_USERNAME/styleup.git
```

### 6. Push to GitHub
```bash
git branch -M main
git push -u origin main
```

## What Gets Pushed

### ✅ Included Files
- All source code (frontend & backend)
- Configuration files
- Documentation files (.md)
- Database schemas (.sql)
- Scripts (.bat, .sh, .php)
- Package files (package.json)

### ❌ Excluded Files (via .gitignore)
- `node_modules/` - Dependencies (too large)
- `.env` - Environment variables (sensitive)
- `backend/uploads/` - User uploads
- Database files (.frm, .ibd)
- Temporary files
- IDE settings

## Important: Protect Sensitive Data

### Files to Check Before Pushing:
1. ✅ `frontend/.env` - Should be in .gitignore
2. ✅ `backend/.env` - Should be in .gitignore
3. ✅ `backend/config/database.php` - Check for hardcoded passwords
4. ✅ Any files with API keys or secrets

### Create .env.example Files
We already have:
- ✅ `frontend/.env.example` - Template for frontend
- ✅ `backend/.env.example` - Template for backend (create if missing)

## GitHub Repository Structure

```
styleup/
├── frontend/
│   ├── components/
│   ├── lib/
│   ├── styles/
│   ├── package.json
│   ├── .env.example
│   └── ...
├── backend/
│   ├── api/
│   ├── config/
│   ├── database/
│   ├── includes/
│   ├── .env.example
│   └── ...
├── guidelines/
├── style_up_extracted/
├── .gitignore
├── README.md
├── package.json
└── ...
```

## After Pushing

### 1. Verify on GitHub
1. Go to your repository: `https://github.com/YOUR_USERNAME/styleup`
2. Check all files are there
3. Verify .env files are NOT visible
4. Check README.md displays correctly

### 2. Clone on Another Machine
```bash
git clone https://github.com/YOUR_USERNAME/styleup.git
cd styleup
```

### 3. Setup on New Machine
```bash
# Install frontend dependencies
cd frontend
npm install

# Copy environment files
cp .env.example .env
# Edit .env with your settings

# Setup backend
cd ../backend
cp .env.example .env
# Edit .env with your settings

# Import database
# Run SQL files in backend/database/
```

## Common Issues & Solutions

### Issue 1: "fatal: not a git repository"
**Solution**: Run `git init` first

### Issue 2: "remote origin already exists"
**Solution**: 
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/styleup.git
```

### Issue 3: "failed to push some refs"
**Solution**:
```bash
git pull origin main --allow-unrelated-histories
git push -u origin main
```

### Issue 4: "Permission denied (publickey)"
**Solution**: Use HTTPS instead of SSH, or setup SSH keys:
```bash
# Use HTTPS URL
git remote set-url origin https://github.com/YOUR_USERNAME/styleup.git
```

### Issue 5: Files too large
**Solution**: Check .gitignore includes:
```
node_modules/
*.ibd
*.frm
backend/uploads/*
```

## Update Repository (After Changes)

### Quick Update
```bash
UPDATE_GITHUB.bat
```

### Manual Update
```bash
# Check what changed
git status

# Add all changes
git add .

# Commit with message
git commit -m "Description of changes"

# Push to GitHub
git push
```

## Branching Strategy

### Create Feature Branch
```bash
git checkout -b feature/new-feature
# Make changes
git add .
git commit -m "Add new feature"
git push -u origin feature/new-feature
```

### Merge to Main
```bash
git checkout main
git merge feature/new-feature
git push
```

## Collaboration

### Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/styleup.git
```

### Pull Latest Changes
```bash
git pull origin main
```

### Add Collaborators
1. Go to repository settings
2. Click "Collaborators"
3. Add GitHub usernames

## GitHub Features to Use

### 1. Issues
Track bugs and feature requests:
- Go to "Issues" tab
- Click "New issue"
- Describe the problem/feature

### 2. Projects
Organize work:
- Go to "Projects" tab
- Create project board
- Add cards for tasks

### 3. Wiki
Documentation:
- Go to "Wiki" tab
- Create pages for documentation

### 4. Releases
Version your project:
- Go to "Releases" tab
- Create new release
- Tag version (e.g., v1.0.0)

## Best Practices

### Commit Messages
```bash
# Good
git commit -m "Fix: Supplier approval not working"
git commit -m "Feature: Add order comments system"
git commit -m "Update: Improve notification display"

# Bad
git commit -m "fix"
git commit -m "changes"
git commit -m "update"
```

### Commit Frequency
- ✅ Commit after completing a feature
- ✅ Commit after fixing a bug
- ✅ Commit before major changes
- ❌ Don't commit broken code
- ❌ Don't commit sensitive data

### .gitignore Best Practices
```gitignore
# Dependencies
node_modules/
vendor/

# Environment
.env
.env.local

# Build
dist/
build/

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db

# Uploads
backend/uploads/*
!backend/uploads/.gitkeep

# Database
*.ibd
*.frm
```

## Security Checklist

Before pushing, verify:
- [ ] No passwords in code
- [ ] No API keys in code
- [ ] .env files in .gitignore
- [ ] Database credentials not hardcoded
- [ ] No sensitive user data
- [ ] No private keys or certificates

## Repository Settings

### Recommended Settings:
1. **Branch Protection**
   - Protect main branch
   - Require pull request reviews
   - Require status checks

2. **Security**
   - Enable Dependabot alerts
   - Enable secret scanning
   - Enable vulnerability alerts

3. **Visibility**
   - Private: For development
   - Public: For open source

## Useful Git Commands

```bash
# Check status
git status

# View commit history
git log

# View changes
git diff

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1

# View remote URL
git remote -v

# Change remote URL
git remote set-url origin NEW_URL

# Create branch
git branch branch-name

# Switch branch
git checkout branch-name

# Delete branch
git branch -d branch-name

# Stash changes
git stash

# Apply stashed changes
git stash pop
```

## Next Steps

1. ✅ Run `SETUP_GITHUB.bat`
2. ✅ Create GitHub repository
3. ✅ Push code to GitHub
4. ✅ Verify files on GitHub
5. ✅ Add README.md with project info
6. ✅ Add collaborators (if needed)
7. ✅ Setup branch protection
8. ✅ Enable security features

## Support

If you encounter issues:
1. Check this guide
2. Check GitHub documentation: https://docs.github.com
3. Check Git documentation: https://git-scm.com/doc
4. Search Stack Overflow
5. Ask in GitHub Community

---

**Ready to push?** Run `SETUP_GITHUB.bat` to get started!
