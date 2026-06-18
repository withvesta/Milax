# 🚀 Milax Enterprise Limited – Deployment Guide

## Files in this project
- `index.html` — Main website, order request system & admin portal
- `style.css` — Premium dark-indigo, gold, and purple style sheet
- `app.js` — JavaScript logic (order calculations, dynamic inventory controller, storage database)

---

## 🔐 Administrator Portal Access
- **URL:** Click "Admin" in the navigation bar.
- **Passcode:** `MilaxKK`
> ⚠️ You can change the dashboard passcode in `app.js` on line 11: `const ADMIN_PASSCODE = "MilaxKK";`

---

## 📦 Deploy to GitHub Pages (Free Static Hosting)

### Step 1: Create a GitHub Account
Go to https://github.com and sign up (free if you don't have one).

### Step 2: Create a New Repository
1. Click **"New repository"**
2. Name it: `milax-pos` (or anything you prefer)
3. Set it to **Public**
4. Click **"Create repository"**

### Step 3: Upload Your Files
1. Click **"uploading an existing file"** on the repo welcome page.
2. Drag and drop `index.html`, `style.css`, and `app.js` from your machine.
3. Click **"Commit changes"** at the bottom.

### Step 4: Enable GitHub Pages
1. Navigate to **Settings** → **Pages** inside the repository.
2. Under "Build and deployment" -> "Source", select **Deploy from a branch**.
3. Under "Branch", choose **main** and path `/root`.
4. Click **Save**.
5. Your site will be live at: `https://YOUR-USERNAME.github.io/milax-pos`

---

## 🔥 Deploy to Firebase Hosting (Professional)

### Step 1: Install Node.js
Download and install Node.js from https://nodejs.org (LTS is recommended).

### Step 2: Install Firebase CLI
Open your terminal (PowerShell or Command Prompt) and install the tools globally:
```
npm install -g firebase-tools
```

### Step 3: Authenticate and Initialize
Login to your Google account linked to Firebase:
```
firebase login
```
Run the setup wizard:
```
firebase init hosting
```
- Choose: **Use an existing project** (or create a new one).
- Select directory folder to publish: `.` (current folder).
- Configure as single-page app: **No**.

### Step 4: Deploy
Deploy the static assets:
```
firebase deploy
```
Your site will be live at your custom domain or: `https://YOUR-PROJECT-NAME.web.app`

---

## 📞 Support & Contacts
For issues regarding the stationery products or printing specifications, reach out:
- Email: milaxenterprises@gmail.com
- Phone: 0727407275
- Address: Ambwere Plaza Wing B, Kakamega, Kenya
- P.O. Box: 2848 500100 Kakamega
