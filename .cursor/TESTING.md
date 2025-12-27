# Testing Guide

## Quick Test Checklist

### 1. Setup (First Time)
- [ ] Create `.env.local` file with:
  ```bash
  ADMIN_USERNAME=bhaskar
  ADMIN_PASSWORD=your-secure-password
  ```
- [ ] Run `npm install` (if not done)
- [ ] Run `npm run dev`

### 2. Public Pages (No Login Required)
- [ ] **Home Page** (`http://localhost:3000`)
  - [ ] See About section
  - [ ] See Social links (if configured)
  - [ ] See Resume and Blog cards
  - [ ] Navigation works

- [ ] **Resume Page** (`http://localhost:3000/resume`)
  - [ ] See Google Drive link button
  - [ ] Link opens in new tab

- [ ] **Blog Page** (`http://localhost:3000/blog`)
  - [ ] See blog posts (if any)
  - [ ] Filter by year works
  - [ ] Filter by month works (after selecting year)
  - [ ] Click post to view full content

- [ ] **Blog Post** (`http://localhost:3000/blog/[id]`)
  - [ ] See full post content
  - [ ] Markdown renders correctly
  - [ ] Back to blog link works

### 3. Authentication (Login Required)
- [ ] **Admin Dashboard** (`http://localhost:3000/admin`)
  - [ ] Login form appears
  - [ ] Enter username and password
  - [ ] Login successful → see dashboard
  - [ ] All edit links visible

- [ ] **About Edit** (`http://localhost:3000/about/edit`)
  - [ ] Login required
  - [ ] Edit content in textarea
  - [ ] Save changes
  - [ ] Verify changes appear on home page

- [ ] **Resume Edit** (`http://localhost:3000/resume/edit`)
  - [ ] Login required
  - [ ] Update Google Drive link
  - [ ] Save changes
  - [ ] Verify link updated on resume page

- [ ] **Blog Edit** (`http://localhost:3000/blog/edit`)
  - [ ] Login required
  - [ ] See list of posts (or empty)
  - [ ] Click "+ Create New Post"
  - [ ] Fill in form:
    - Title
    - Excerpt
    - Date
    - Content (markdown)
  - [ ] Save post
  - [ ] Verify post appears in list
  - [ ] Edit existing post
  - [ ] Delete post (with confirmation)

- [ ] **Social Links Edit** (`http://localhost:3000/connect/edit`)
  - [ ] Login required
  - [ ] Add Instagram, LinkedIn, X, Email links
  - [ ] Save changes
  - [ ] Verify links appear on home page

### 4. Security Tests
- [ ] Try accessing `/admin` without login → should show login form
- [ ] Try wrong password → should show error
- [ ] Login successfully → session persists on page refresh
- [ ] Logout → should require login again
- [ ] Session expires after 24 hours (test by manually expiring token)

### 5. Markdown Testing (Blog)
Test these markdown features in blog editor:
- [ ] `# Heading` → renders as large heading
- [ ] `## Subheading` → renders as subheading
- [ ] `**bold**` → renders as bold
- [ ] `*italic*` → renders as italic
- [ ] `- List item` → renders as bullet list
- [ ] Code blocks with ``` → renders correctly
- [ ] Inline `code` → renders correctly

## Common Issues

### Issue: "ADMIN_PASSWORD not set"
**Solution**: Create `.env.local` file with `ADMIN_PASSWORD=your-password`

### Issue: Blog posts not showing
**Solution**: Check `data/blog.json` exists and has valid JSON

### Issue: Changes not appearing
**Solution**: 
- Refresh the page
- Check browser console for errors
- Verify JSON files are being saved correctly

### Issue: Can't login
**Solution**:
- Check `.env.local` file exists
- Verify `ADMIN_USERNAME` and `ADMIN_PASSWORD` are set
- Check server logs for errors
- Try restarting dev server

## Test Data

### Sample Blog Post
```
Title: My First Blog Post
Excerpt: This is a test post to verify the blog system works.
Date: 2024-12-15
Content:
# My First Blog Post

This is a test post.

## Features

- Markdown support
- Easy editing
- Year/month filtering

**Bold text** and *italic text*
```

### Sample Social Links
- Instagram: `https://instagram.com/yourusername`
- LinkedIn: `https://linkedin.com/in/yourusername`
- X: `https://x.com/yourusername`
- Email: `your.email@example.com`

