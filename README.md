# LGU GradFlow

Portal for Lahore Garrison University - FYP & Degree Workflow Automation System

## Features

- **Multi-role Authentication**: Student, Supervisor, Examiner, HOD, Dean, Student Affairs, Accounts, Admin
- **FYP Management**: Complete lifecycle from idea submission to external evaluation
- **Degree Clearance**: Unified digital clearance system across all departments
- **Document Management**: Upload and manage proposals, SRS, thesis documents
- **Notification System**: Real-time alerts for approvals, rejections, and reminders
- **Admin Dashboard**: Analytics and monitoring across all departments

## Tech Stack

- React 18 with Vite
- Firebase (Authentication)
- Supabase (Database & Storage)
- Tailwind CSS
- React Router

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Configure Firebase:
   - Create a Firebase project
   - Copy your config to `src/config/firebase.js`

3. Configure Supabase:
   - Create a Supabase project
   - Copy your URL and anon key to `src/config/supabase.js`

4. Run development server:
```bash
npm run dev
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── contexts/      # React contexts (Auth, etc.)
├── hooks/         # Custom hooks
├── services/      # Firebase & Supabase services
├── utils/         # Utility functions
├── config/        # Configuration files
└── styles/        # Global styles
```

