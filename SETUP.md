# LGU GradFlow Setup Guide

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Firebase account
- Supabase account

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use an existing one
3. Enable Authentication:
   - Go to Authentication > Sign-in method
   - Enable Email/Password provider
4. Enable Storage:
   - Go to Storage
   - Create a storage bucket
5. Get your Firebase configuration:
   - Go to Project Settings > General
   - Copy your web app configuration

## Step 3: Supabase Setup

1. Go to [Supabase](https://supabase.com/)
2. Create a new project
3. Go to SQL Editor and run the schema from `database/schema.sql`
4. Get your Supabase credentials:
   - Go to Settings > API
   - Copy your Project URL and anon/public key

## Step 4: Environment Variables

1. Copy `env.example` to `.env`:
```bash
cp env.example .env
```

2. Fill in your Firebase and Supabase credentials in `.env`:
```
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id

VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Step 5: Database Setup

1. Open Supabase SQL Editor
2. Copy and paste the contents of `database/schema.sql`
3. Run the SQL script to create all tables and policies

## Step 6: Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Step 7: Create Your First Admin User

1. Go to the registration page
2. Register with role "admin"
3. This will be your system administrator account

## Project Structure

```
src/
├── components/        # Reusable UI components
├── pages/            # Page components (organized by role)
├── contexts/         # React contexts (Auth, etc.)
├── services/         # Firebase & Supabase services
├── config/           # Configuration files
└── styles/           # Global styles
```

## User Roles

- **student**: Submit FYP ideas, track progress, request degree clearance
- **supervisor**: Review ideas, proposals, SRS
- **internal_examiner**: Conduct internal evaluations
- **external_examiner**: Conduct external evaluations
- **hod**: Approve enrollments, department clearances
- **dean**: Approve academic clearances
- **student_affairs**: Approve hostel/library/lab clearances
- **accounts**: Approve financial clearances
- **admin**: Manage users, configure workflows

## Features

### FYP Management
- Idea submission with duplicate checking
- Supervisor selection and approval
- Proposal submission and review
- SRS submission and review
- Internal and external evaluations

### Degree Clearance
- Multi-department clearance system
- Department clearance (HOD)
- Academic clearance (Dean)
- Student Affairs clearance
- Accounts clearance
- Automatic completion when all clearances are approved

### Notifications
- Real-time notifications for approvals/rejections
- Document reminders
- Stage progression updates

### Document Management
- Upload proposals, SRS, thesis documents
- Store reports and clearance files
- Download documents

## Troubleshooting

### Authentication Issues
- Ensure Firebase Authentication is enabled
- Check that email/password provider is enabled
- Verify Firebase config in `.env`

### Database Issues
- Ensure Supabase tables are created
- Check RLS policies are set correctly
- Verify Supabase credentials in `.env`

### Storage Issues
- Ensure Firebase Storage is enabled
- Check storage rules allow uploads
- Verify storage bucket name in config

## Production Deployment

1. Build the application:
```bash
npm run build
```

2. Deploy the `dist` folder to your hosting service (Vercel, Netlify, etc.)

3. Update environment variables in your hosting platform

4. Ensure Firebase and Supabase allow requests from your production domain

## Support

For issues or questions, please refer to the project documentation or contact the development team.

