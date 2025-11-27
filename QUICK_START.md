# Quick Start Guide - LGU GradFlow

## ✅ Setup Complete!

Your Firebase and Supabase credentials have been configured. All dependencies are installed.

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```
The application will start at `http://localhost:3000`

### Production Build
```bash
npm run build
```
The optimized build will be in the `dist` folder.

### Preview Production Build
```bash
npm run preview
```

## 📋 Important Next Steps

### 1. Firebase Setup
- ✅ Configuration added
- ⚠️ **Action Required**: Enable Authentication in Firebase Console
  - Go to [Firebase Console](https://console.firebase.google.com/)
  - Select your project: `lgu-gradflow`
  - Go to **Authentication** > **Sign-in method**
  - Enable **Email/Password** provider

- ⚠️ **Action Required**: Enable Storage in Firebase Console
  - Go to **Storage** in Firebase Console
  - Click **Get Started**
  - Start in **test mode** (you can update rules later)
  - Storage bucket: `lgu-gradflow.firebasestorage.app`

### 2. Firebase Firestore Setup
- ⚠️ **Action Required**: Enable Firestore Database
  - Go to [Firebase Console](https://console.firebase.google.com/)
  - Select your project: `lgu-gradflow`
  - Go to **Firestore Database**
  - Click **Create Database**
  - Start in **test mode**
  - Collections will be created automatically on first use
  - See `FIRESTORE_SETUP.md` for security rules

### 3. Supabase Storage Setup
- ⚠️ **Action Required**: Create Storage Bucket
  - Go to [Supabase Dashboard](https://supabase.com/dashboard)
  - Select your project
  - Go to **Storage**
  - Click **New bucket**
  - Name: `GradFlowDB`
  - Set to **Public** (or configure access policies)
  - See `FIRESTORE_SETUP.md` for storage policies

## 📊 Architecture

- **Firebase Firestore**: All text/data storage (users, FYP data, clearances, notifications)
- **Supabase Storage**: File uploads only (documents, proposals, SRS, thesis)
- **Firebase Auth**: User authentication

## 🧪 Testing the Application

1. **Start the dev server**: `npm run dev`
2. **Create Admin Account**:
   - Go to `/create-admin` or click "Create Admin" on login page
   - Click "Create Admin Account" button
   - Admin credentials: `admin@lgu.com` / `lgu12345`
3. **Login as Admin**: Use the admin credentials to log in
4. **Register other users**: 
   - Non-student accounts will require admin approval
   - Students are auto-approved

## 📁 Project Structure

```
LGU-GradFlow/
├── src/
│   ├── components/      # UI components
│   ├── pages/          # Page components (by role)
│   ├── contexts/       # React contexts
│   ├── services/       # API services
│   └── config/         # Firebase & Supabase config ✅
├── database/
│   └── schema.sql      # Database schema (run in Supabase)
├── dist/               # Production build output
└── package.json        # Dependencies ✅
```

## 🔧 Configuration Files

- **Firebase**: `src/config/firebase.js` ✅ Configured
- **Supabase**: `src/config/supabase.js` ✅ Configured
- **Environment**: Credentials are hardcoded in config files (fallback values)

## 🚨 Common Issues & Solutions

### Issue: "Firebase: Error (auth/configuration-not-found)"
**Solution**: Make sure Email/Password authentication is enabled in Firebase Console

### Issue: "Failed to fetch" or Supabase errors
**Solution**: 
1. Check Supabase project is active
2. Verify the schema.sql has been run
3. Check Row Level Security policies

### Issue: Storage upload fails
**Solution**: 
1. Enable Firebase Storage
2. Check storage rules allow uploads
3. Verify bucket name matches

## 📦 Deployment

### Vercel/Netlify
1. Push code to GitHub
2. Connect repository to Vercel/Netlify
3. Add environment variables (optional, since config has fallbacks)
4. Deploy!

### Manual Deployment
1. Run `npm run build`
2. Upload `dist` folder to your hosting service
3. Configure server to serve `index.html` for all routes (SPA routing)

## ✨ Features Ready to Use

- ✅ Multi-role authentication (8 roles)
- ✅ FYP Management System
- ✅ Degree Clearance Workflow
- ✅ Document Upload/Management
- ✅ Notification System
- ✅ Admin Dashboard
- ✅ All role-specific dashboards

## 🎯 Next Steps After Setup

1. Run the database schema in Supabase
2. Enable Firebase Authentication
3. Enable Firebase Storage
4. Create your first admin user
5. Test the workflows!

---

**Need Help?** Check `SETUP.md` for detailed instructions or `PROJECT_SUMMARY.md` for feature overview.

