import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  GraduationCap, 
  LogOut, 
  Menu, 
  X,
  FileText,
  UserCheck,
  ClipboardCheck,
  Users,
  Settings,
  Bell
} from 'lucide-react';
import { useState } from 'react';

function Layout() {
  const { currentUser, userRole, userData, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  // Navigation items based on role
  const getNavItems = () => {
    const baseItems = [];

    switch (userRole) {
      case 'student':
        return [
          { path: '/student', label: 'Dashboard', icon: GraduationCap },
          { path: '/student/fyp-submission', label: 'Submit FYP Idea', icon: FileText },
          { path: '/student/supervisor-selection', label: 'Select Supervisor', icon: UserCheck },
          { path: '/student/fyp-tracking', label: 'Track FYP', icon: ClipboardCheck },
          { path: '/student/degree-clearance', label: 'Degree Clearance', icon: GraduationCap },
        ];
      case 'supervisor':
        return [
          { path: '/supervisor', label: 'Dashboard', icon: GraduationCap },
          { path: '/supervisor/idea-review', label: 'Review Ideas', icon: FileText },
          { path: '/supervisor/proposal-review', label: 'Review Proposals', icon: FileText },
          { path: '/supervisor/srs-review', label: 'Review SRS', icon: FileText },
        ];
      case 'internal_examiner':
      case 'external_examiner':
        return [
          { path: '/examiner', label: 'Dashboard', icon: GraduationCap },
          { path: '/examiner/evaluations', label: 'Evaluations', icon: ClipboardCheck },
        ];
      case 'hod':
        return [
          { path: '/hod', label: 'Dashboard', icon: GraduationCap },
          { path: '/hod/enrollment-approval', label: 'Enrollment Approval', icon: UserCheck },
        ];
      case 'dean':
        return [
          { path: '/dean', label: 'Dashboard', icon: GraduationCap },
          { path: '/dean/academic-clearance', label: 'Academic Clearance', icon: ClipboardCheck },
        ];
      case 'student_affairs':
        return [
          { path: '/student-affairs', label: 'Dashboard', icon: GraduationCap },
          { path: '/student-affairs/clearance', label: 'Clearance', icon: ClipboardCheck },
        ];
      case 'accounts':
        return [
          { path: '/accounts', label: 'Dashboard', icon: GraduationCap },
          { path: '/accounts/financial-clearance', label: 'Financial Clearance', icon: ClipboardCheck },
        ];
      case 'admin':
        return [
          { path: '/admin', label: 'Dashboard', icon: GraduationCap },
          { path: '/admin/user-approvals', label: 'User Approvals', icon: UserCheck },
          { path: '/admin/users', label: 'User Management', icon: Users },
          { path: '/admin/workflow', label: 'Workflow Config', icon: Settings },
        ];
      default:
        return baseItems;
    }
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300 ease-in-out
        lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b">
            <div className="flex items-center space-x-2">
              <GraduationCap className="h-8 w-8 text-primary-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">LGU GradFlow</h1>
                <p className="text-xs text-gray-500">Lahore Garrison University</p>
              </div>
            </div>
          </div>

          {/* User Info */}
          <div className="p-4 border-b bg-gray-50">
            <p className="text-sm font-medium text-gray-900">{userData?.name || 'User'}</p>
            <p className="text-xs text-gray-500 capitalize">{userRole?.replace('_', ' ')}</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li key={item.path}>
                  <button
                    onClick={() => {
                      navigate(item.path);
                      setSidebarOpen(false);
                    }}
                    className={`
                      w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                      ${location.pathname === item.path
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-700 hover:bg-gray-100'
                      }
                    `}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Sign Out */}
          <div className="p-4 border-t">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Top Bar */}
        <header className="bg-white shadow-sm sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 py-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            
            <div className="flex items-center space-x-4">
              <button className="p-2 rounded-lg hover:bg-gray-100 relative">
                <Bell className="h-6 w-6 text-gray-600" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;

