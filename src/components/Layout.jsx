import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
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
  Bell,
  Sun,
  Moon,
  CheckCircle,
  AlertCircle,
  Info,
  AlertTriangle
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { getUserNotifications, markNotificationRead, getUnreadCount } from '../services/notificationService';
import icon from '../assets/LGUIcon.ico';

function Layout() {
  const { currentUser, userRole, userData, signOut } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const notificationRef = useRef(null);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  // Load notifications
  useEffect(() => {
    if (currentUser && userData?.id) {
      loadNotifications();
      loadUnreadCount();
      
      // Refresh notifications every 30 seconds
      const interval = setInterval(() => {
        loadNotifications();
        loadUnreadCount();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [currentUser, userData?.id]);

  // Close notifications when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }

    if (notificationsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [notificationsOpen]);

  async function loadNotifications() {
    if (!userData?.id) return;
    
    try {
      setLoadingNotifications(true);
      const data = await getUserNotifications(userData.id);
      setNotifications(data || []);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  }

  async function loadUnreadCount() {
    if (!userData?.id) return;
    
    try {
      const count = await getUnreadCount(userData.id);
      setUnreadCount(count);
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  }

  async function handleNotificationClick(notification) {
    if (!notification.read && notification.id) {
      try {
        await markNotificationRead(notification.id);
        setNotifications(prev => 
          prev.map(n => n.id === notification.id ? { ...n, read: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }

    if (notification.link) {
      navigate(notification.link);
      setNotificationsOpen(false);
    }
  }

  function getNotificationIcon(type) {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  }

  function formatDate(timestamp) {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  }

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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white dark:bg-gray-800 shadow-lg dark:shadow-gray-900/50 z-50 transform transition-transform duration-300 ease-in-out border-r border-gray-200 dark:border-gray-700
        lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <img 
                src={icon} 
                alt="LGU Icon" 
                className="h-8 w-8 object-contain"
              />
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">LGU GradFlow</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Lahore Garrison University</p>
              </div>
            </div>
          </div>

          {/* User Info */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{userData?.name || 'User'}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{userRole?.replace('_', ' ')}</p>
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
                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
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
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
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
        <header className="bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-900/50 sticky top-0 z-30 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
              >
                {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
              
              {/* Notifications */}
              <div className="relative" ref={notificationRef}>
                <button 
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 relative text-gray-600 dark:text-gray-300 transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="h-6 w-6" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 h-5 w-5 bg-red-500 dark:bg-red-400 rounded-full flex items-center justify-center text-xs text-white font-medium">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {notificationsOpen && (
                  <div className="absolute left-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl dark:shadow-gray-900/50 border border-gray-200 dark:border-gray-700 z-[60] max-h-96 overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Notifications</h3>
                    </div>
                    
                    <div className="overflow-y-auto flex-1">
                      {loadingNotifications ? (
                        <div className="p-8 text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 dark:border-primary-400 mx-auto"></div>
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                          <p className="text-gray-500 dark:text-gray-400 text-sm">No notifications</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-200 dark:divide-gray-700">
                          {notifications.map((notification) => (
                            <button
                              key={notification.id}
                              onClick={() => handleNotificationClick(notification)}
                              className={`w-full text-left p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                                !notification.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                              }`}
                            >
                              <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0 mt-0.5">
                                  {getNotificationIcon(notification.type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm font-medium ${
                                    !notification.read 
                                      ? 'text-gray-900 dark:text-gray-100' 
                                      : 'text-gray-600 dark:text-gray-400'
                                  }`}>
                                    {notification.title}
                                  </p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                                    {notification.message}
                                  </p>
                                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                                    {formatDate(notification.created_at)}
                                  </p>
                                </div>
                                {!notification.read && (
                                  <div className="flex-shrink-0">
                                    <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                                  </div>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Dark Mode Toggle */}
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                aria-label="Toggle dark mode"
              >
                {darkMode ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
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

