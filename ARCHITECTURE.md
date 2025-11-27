# LGU GradFlow Architecture

## Technology Stack

### Data Storage
- **Firebase Firestore**: All text/data storage
  - Users, FYP ideas, proposals, SRS
  - Evaluations, clearances, notifications
  - Real-time database with automatic scaling

### File Storage
- **Supabase Storage**: File uploads only
  - Documents (proposals, SRS, thesis)
  - Reports and clearance files
  - Bucket: `GradFlowDB`

### Authentication
- **Firebase Authentication**: User authentication
  - Email/Password authentication
  - Secure token management

## Data Flow

### User Registration/Login
1. User registers/logs in via Firebase Auth
2. User data stored in Firestore `users` collection
3. Role-based access control via Firestore queries

### FYP Workflow
1. Student submits idea → Firestore `fyp_ideas`
2. Supervisor reviews → Updates Firestore
3. Documents uploaded → Supabase Storage
4. Document URLs stored in Firestore

### File Upload Flow
1. User selects file
2. File uploaded to Supabase Storage bucket `GradFlowDB`
3. Public URL returned
4. URL stored in Firestore document

## Collections Structure

### Firestore Collections

```
users/
  ├── {userId}/
      ├── firebase_uid
      ├── email
      ├── name
      ├── role
      ├── student_id
      ├── department
      └── timestamps

fyp_ideas/
  ├── {ideaId}/
      ├── student_id
      ├── title
      ├── description
      ├── status
      ├── supervisor_id
      ├── supervisor_status
      └── enrollment_status

fyp_proposals/
  ├── {proposalId}/
      ├── idea_id
      ├── document_url (Supabase Storage URL)
      └── status

fyp_srs/
  ├── {srsId}/
      ├── idea_id
      ├── document_url (Supabase Storage URL)
      └── status

fyp_evaluations/
  ├── {evalId}/
      ├── idea_id
      ├── examiner_type
      ├── marks
      └── feedback

degree_clearance/
  ├── {clearanceId}/
      ├── student_id
      ├── department_status
      ├── academic_status
      └── overall_status

notifications/
  ├── {notificationId}/
      ├── user_id
      ├── title
      ├── message
      └── read
```

### Supabase Storage Structure

```
GradFlowDB/
  └── documents/
      ├── {timestamp}_{filename}.pdf
      ├── {timestamp}_{filename}.doc
      └── ...
```

## Service Layer

### Services

1. **fypService.js**
   - All FYP operations use Firestore
   - Document upload uses Supabase Storage

2. **clearanceService.js**
   - All clearance operations use Firestore

3. **notificationService.js**
   - All notifications use Firestore

4. **storageService.js**
   - Handles Supabase Storage uploads/downloads
   - Returns public URLs for files

5. **firestoreHelpers.js**
   - Helper functions for common Firestore operations
   - User data retrieval

## Benefits of This Architecture

1. **Cost Effective**: 
   - Firebase free tier for Firestore
   - Supabase free tier for storage

2. **Scalable**: 
   - Firestore auto-scales
   - Supabase Storage handles large files

3. **Real-time**: 
   - Firestore provides real-time updates
   - No need for polling

4. **Secure**: 
   - Firebase Auth handles authentication
   - Firestore security rules for data access
   - Supabase storage policies for file access

## Migration from Supabase Database

All data operations have been migrated from Supabase PostgreSQL to Firestore:
- ✅ User management
- ✅ FYP workflow
- ✅ Clearance system
- ✅ Notifications

Only file storage remains in Supabase.


