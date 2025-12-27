# How to Push Code to GitHub

## Step-by-Step Guide

### Step 1: Create a GitHub Repository

1. Go to [github.com](https://github.com) and sign in
2. Click the **"+"** icon in top right → **"New repository"**
3. Repository name: `personal-website` (or any name you like)
4. Description: "My personal website built with Next.js"
5. Choose **Public** or **Private**
6. **DO NOT** initialize with README, .gitignore, or license (we already have these)
7. Click **"Create repository"**

### Step 2: Connect Local Repository to GitHub

After creating the repo, GitHub will show you commands. Use these:

```bash
# Add the GitHub repository as remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/personal-website.git

# Verify it was added
git remote -v
```

### Step 3: Push Your Code

```bash
# Make sure all changes are committed
git add .
git commit -m "Initial commit: Personal website with blog, resume, and admin features"

# Push to GitHub (first time)
git push -u origin main
```

### Step 4: Verify

1. Go to your GitHub repository page
2. You should see all your files there
3. Check that `.env.local` is **NOT** visible (it's in .gitignore)

---

## If You Already Have a Remote

If `git remote -v` shows a remote URL, you can:

```bash
# Check current status
git status

# If there are uncommitted changes:
git add .
git commit -m "Your commit message"

# Push to GitHub
git push origin main
```

---

## Important Notes

✅ **`.env.local` is in `.gitignore`** - It won't be pushed (this is correct!)  
✅ **All your code files will be pushed**  
✅ **Your secrets stay local** - Set them in Vercel Dashboard later  

---

## Quick Commands Reference

```bash
# Check git status
git status

# Add all files
git add .

# Commit changes
git commit -m "Your message here"

# Push to GitHub
git push origin main

# Check remote
git remote -v
```

---

## Troubleshooting

### "Repository not found"
- Check the repository name and your GitHub username
- Make sure you have access to the repository

### "Authentication failed"
- Use GitHub Personal Access Token instead of password
- Or use SSH: `git@github.com:USERNAME/repo.git`

### "Updates were rejected"
- Someone else pushed changes, pull first: `git pull origin main`
- Then push again: `git push origin main`

