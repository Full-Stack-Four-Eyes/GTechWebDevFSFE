# Firestore Setup Guide

## Overview

The application now uses:
- **Firebase Firestore**: For all text/data storage
- **Supabase Storage**: For file uploads only

## Firestore Setup Steps

### 1. Enable Firestore in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `lgu-gradflow`
3. Click on **Firestore Database** in the left menu
4. Click **Create Database**
5. Select **Start in test mode** (you can update security rules later)
6. Choose a location (preferably close to your users)
7. Click **Enable**

### 2. Firestore Security Rules

After creating the database, update the security rules in Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // FYP Ideas
    match /fyp_ideas/{ideaId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null && (
        resource.data.student_id == request.auth.uid ||
        resource.data.supervisor_id == request.auth.uid ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
      );
    }
    
    // FYP Proposals
    match /fyp_proposals/{proposalId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
    }
    
    // FYP SRS
    match /fyp_srs/{srsId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
    }
    
    // FYP Evaluations
    match /fyp_evaluations/{evalId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
    }
    
    // Degree Clearance
    match /degree_clearance/{clearanceId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
    }
    
    // Notifications
    match /notifications/{notificationId} {
      allow read: if request.auth != null && 
        resource.data.user_id == request.auth.uid;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        resource.data.user_id == request.auth.uid;
    }
  }
}
```

**Note**: These are basic rules. Adjust based on your security requirements.

### 3. Create Firestore Indexes

Some queries require composite indexes. Firestore will prompt you to create them when needed, or you can create them manually:

1. Go to Firestore → Indexes
2. Create indexes for:
   - `fyp_ideas`: `supervisor_status` + `created_at`
   - `fyp_ideas`: `student_id` + `created_at`
   - `fyp_ideas`: `supervisor_status` + `enrollment_status` + `created_at`
   - `degree_clearance`: `student_id` + `created_at`
   - `notifications`: `user_id` + `created_at`
   - `notifications`: `user_id` + `read` + `created_at`

### 4. Supabase Storage Setup

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Storage**
4. Click **New bucket**
5. Name: `GradFlowDB`
6. Set to **Public** (or configure proper access policies)
7. Click **Create bucket**

### 5. Supabase Storage Policies

In Supabase, go to Storage → Policies and add:

```sql
-- Allow authenticated users to upload files
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'GradFlowDB');

-- Allow authenticated users to read files
CREATE POLICY "Allow authenticated reads"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'GradFlowDB');

-- Allow authenticated users to delete their own files
CREATE POLICY "Allow authenticated deletes"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'GradFlowDB');
```

## Collections Structure

Firestore will automatically create collections when you first add documents. The structure is:

- `users/` - User accounts
- `fyp_ideas/` - FYP idea submissions
- `fyp_proposals/` - Proposal documents
- `fyp_srs/` - SRS documents
- `fyp_evaluations/` - Evaluation records
- `degree_clearance/` - Clearance requests
- `notifications/` - User notifications

## Testing

1. Start the app: `npm run dev`
2. Register a user - this will create the first document in Firestore
3. Check Firestore Console to see collections being created
4. Test file upload - check Supabase Storage bucket

## Important Notes

- Firestore uses `serverTimestamp()` for timestamps
- Document IDs are auto-generated
- No need to run SQL schema - collections are created on first use
- Timestamps in Firestore are Timestamp objects (use `.toDate()` to convert)


