import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import FYPSubmission from './pages/student/FYPSubmission';
import SupervisorSelection from './pages/student/SupervisorSelection';
import FYPTracking from './pages/student/FYPTracking';
import DegreeClearance from './pages/student/DegreeClearance';
import ProposalUpload from './pages/student/ProposalUpload';
import SRSUpload from './pages/student/SRSUpload';
import FinalDocumentUpload from './pages/student/FinalDocumentUpload';

// Supervisor pages
import SupervisorDashboard from './pages/supervisor/SupervisorDashboard';
import IdeaReview from './pages/supervisor/IdeaReview';
import ProposalReview from './pages/supervisor/ProposalReview';
import SRSReview from './pages/supervisor/SRSReview';

// Examiner pages
import ExaminerDashboard from './pages/examiner/ExaminerDashboard';
import EvaluationForm from './pages/examiner/EvaluationForm';

// HOD pages
import HODDashboard from './pages/hod/HODDashboard';
import EnrollmentApproval from './pages/hod/EnrollmentApproval';

// Dean pages
import DeanDashboard from './pages/dean/DeanDashboard';
import AcademicClearance from './pages/dean/AcademicClearance';

// Student Affairs pages
import StudentAffairsDashboard from './pages/studentAffairs/StudentAffairsDashboard';
import AffairsClearance from './pages/studentAffairs/AffairsClearance';

// Accounts pages
import AccountsDashboard from './pages/accounts/AccountsDashboard';
import FinancialClearance from './pages/accounts/FinancialClearance';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import UserApprovals from './pages/admin/UserApprovals';
import WorkflowConfig from './pages/admin/WorkflowConfig';
import CreateAdmin from './pages/admin/CreateAdmin';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/create-admin" element={<CreateAdmin />} />
          
          <Route element={<Layout />}>
            {/* Student Routes */}
            <Route path="/student" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/student/fyp-submission" element={
              <ProtectedRoute allowedRoles={['student']}>
                <FYPSubmission />
              </ProtectedRoute>
            } />
            <Route path="/student/supervisor-selection" element={
              <ProtectedRoute allowedRoles={['student']}>
                <SupervisorSelection />
              </ProtectedRoute>
            } />
            <Route path="/student/fyp-tracking" element={
              <ProtectedRoute allowedRoles={['student']}>
                <FYPTracking />
              </ProtectedRoute>
            } />
            <Route path="/student/proposal-upload" element={
              <ProtectedRoute allowedRoles={['student']}>
                <ProposalUpload />
              </ProtectedRoute>
            } />
            <Route path="/student/srs-upload" element={
              <ProtectedRoute allowedRoles={['student']}>
                <SRSUpload />
              </ProtectedRoute>
            } />
            <Route path="/student/final-document-upload" element={
              <ProtectedRoute allowedRoles={['student']}>
                <FinalDocumentUpload />
              </ProtectedRoute>
            } />
            <Route path="/student/degree-clearance" element={
              <ProtectedRoute allowedRoles={['student']}>
                <DegreeClearance />
              </ProtectedRoute>
            } />

            {/* Supervisor Routes */}
            <Route path="/supervisor" element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <SupervisorDashboard />
              </ProtectedRoute>
            } />
            <Route path="/supervisor/idea-review" element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <IdeaReview />
              </ProtectedRoute>
            } />
            <Route path="/supervisor/proposal-review" element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <ProposalReview />
              </ProtectedRoute>
            } />
            <Route path="/supervisor/srs-review" element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <SRSReview />
              </ProtectedRoute>
            } />

            {/* Examiner Routes */}
            <Route path="/examiner" element={
              <ProtectedRoute allowedRoles={['internal_examiner', 'external_examiner']}>
                <ExaminerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/examiner/evaluation/:type/:id" element={
              <ProtectedRoute allowedRoles={['internal_examiner', 'external_examiner']}>
                <EvaluationForm />
              </ProtectedRoute>
            } />

            {/* HOD Routes */}
            <Route path="/hod" element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HODDashboard />
              </ProtectedRoute>
            } />
            <Route path="/hod/enrollment-approval" element={
              <ProtectedRoute allowedRoles={['hod']}>
                <EnrollmentApproval />
              </ProtectedRoute>
            } />

            {/* Dean Routes */}
            <Route path="/dean" element={
              <ProtectedRoute allowedRoles={['dean']}>
                <DeanDashboard />
              </ProtectedRoute>
            } />
            <Route path="/dean/academic-clearance" element={
              <ProtectedRoute allowedRoles={['dean']}>
                <AcademicClearance />
              </ProtectedRoute>
            } />

            {/* Student Affairs Routes */}
            <Route path="/student-affairs" element={
              <ProtectedRoute allowedRoles={['student_affairs']}>
                <StudentAffairsDashboard />
              </ProtectedRoute>
            } />
            <Route path="/student-affairs/clearance" element={
              <ProtectedRoute allowedRoles={['student_affairs']}>
                <AffairsClearance />
              </ProtectedRoute>
            } />

            {/* Accounts Routes */}
            <Route path="/accounts" element={
              <ProtectedRoute allowedRoles={['accounts']}>
                <AccountsDashboard />
              </ProtectedRoute>
            } />
            <Route path="/accounts/financial-clearance" element={
              <ProtectedRoute allowedRoles={['accounts']}>
                <FinancialClearance />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <UserManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/user-approvals" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <UserApprovals />
              </ProtectedRoute>
            } />
            <Route path="/admin/workflow" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <WorkflowConfig />
              </ProtectedRoute>
            } />

            <Route path="/" element={<Navigate to="/login" replace />} />
          </Route>
        </Routes>
      </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

