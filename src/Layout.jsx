
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import {
  Home,
  GraduationCap,
  Users,
  Settings,
  BookOpen,
  Award,
  BarChart,
  MessageSquare,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserAndInitialize();
  }, [location.pathname]);

  const loadUserAndInitialize = async () => {
    try {
      const currentUser = await base44.auth.me();
      
      // Auto-initialize new users as students with active status
      if (!currentUser.user_role || currentUser.user_role === '') {
        console.log("Initializing new user as student");
        await base44.auth.updateMe({
          user_role: 'student',
          account_status: 'active',
          registration_date: new Date().toISOString()
        });
        currentUser.user_role = 'student';
        currentUser.account_status = 'active';
      }
      
      // Ensure students are active by default
      if (currentUser.user_role === 'student' && currentUser.account_status === 'pending') {
        console.log("Activating student account");
        await base44.auth.updateMe({ account_status: 'active' });
        currentUser.account_status = 'active';
      }
      
      setUser(currentUser);
    } catch (error) {
      console.log("User not authenticated:", error);
      setUser(null);
    }
  };

  const getNavigationItems = () => {
    const baseItems = [
      { name: "Trang chủ", path: createPageUrl("Home"), icon: Home },
      { name: "Giới thiệu", path: createPageUrl("About"), icon: BookOpen }
    ];

    if (!user) return baseItems;

    const isAdmin = user.role === 'admin' ||
                   ['super_admin', 'sysadmin', 'so_gd', 'principal'].includes(user.user_role);

    if (isAdmin) {
      return [
        ...baseItems,
        { name: "Quản trị", path: createPageUrl("AdminPanel"), icon: Settings },
        { name: "Thống kê", path: createPageUrl("SystemAnalytics"), icon: BarChart }
      ];
    }

    const roleItems = {
      student: [
        { name: "Trắc nghiệm", path: createPageUrl("StudentPortal"), icon: BookOpen },
        { name: "Tổ hợp môn", path: createPageUrl("SubjectCombinations"), icon: Award },
        { name: "Nghề nghiệp", path: createPageUrl("CareersExplore"), icon: Award },
        { name: "Tư vấn AI", path: createPageUrl("AIAdvisor"), icon: MessageSquare }
      ],
      parent: [
        { name: "Con của tôi", path: createPageUrl("ParentPortal"), icon: Users },
        { name: "Hợp tác", path: createPageUrl("ParentTeacherCollaboration"), icon: Users }
      ],
      teacher: [
        { name: "Lớp của tôi", path: createPageUrl("TeacherPortal"), icon: Users },
        { name: "Hợp tác", path: createPageUrl("ParentTeacherCollaboration"), icon: MessageSquare }
      ],
      counselor: [
        { name: "Tư vấn", path: createPageUrl("TeacherPortal"), icon: MessageSquare },
      ]
    };

    return [...baseItems, ...(roleItems[user.user_role] || roleItems['student'])]; // Default to student items
  };

  const navigationItems = getNavigationItems();

  const handleLogout = async () => {
    await base44.auth.logout();
    // Redirect to home or login page after logout
    window.location.href = createPageUrl("Home"); 
  };

  const getRoleLabel = (role) => {
    if (role === 'admin') return 'Quản trị viên';

    const labels = {
      student: "Học sinh",
      parent: "Phụ huynh",
      teacher: "Giáo viên",
      counselor: "Tư vấn viên",
      principal: "Hiệu trưởng",
      super_admin: "Quản trị viên",
      sysadmin: "Quản trị hệ thống",
      so_gd: "Sở GD&ĐT"
    };
    return labels[role] || role;
  };

  const displayRole = user ? (user.role === 'admin' ? user.role : user.user_role) : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <style>{`
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .gradient-animate {
          background-size: 200% 200%;
          animation: gradient-shift 3s ease infinite;
        }
      `}</style>

      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white/95 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to={createPageUrl("Home")} className="flex items-center space-x-3 group">
              <motion.div 
                whileHover={{ rotate: 360, scale: 1.1 }}
                transition={{ duration: 0.6 }}
                className="relative"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg">
                  <GraduationCap className="h-6 w-6 text-white" />
                </div>
              </motion.div>
              <div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Cửa Sổ Nghề Nghiệp
                </h1>
                <p className="text-[10px] text-gray-500">Hướng nghiệp thông minh</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navigationItems.map((item) => {
                const isActive = location.pathname === item.path || 
                               location.pathname === new URL(item.path, window.location.origin).pathname;
                
                return (
                  <motion.div key={item.name} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      to={item.path}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 text-sm font-medium ${
                        isActive
                          ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md"
                          : "text-gray-700 hover:text-blue-600 hover:bg-blue-50"
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            {/* User Menu */}
            <div className="hidden lg:flex items-center gap-3">
              {user ? (
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg hover:shadow-md transition-all cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                          {user.full_name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{user.full_name}</p>
                          <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-[10px] px-1.5 py-0">
                            {getRoleLabel(displayRole)}
                          </Badge>
                        </div>
                        <ChevronDown className="h-4 w-4 text-gray-500" />
                      </motion.button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem 
                        onClick={() => window.location.href = createPageUrl("UserProfile")}
                        className="cursor-pointer"
                      >
                        <UserIcon className="h-4 w-4 mr-2" />
                        Hồ sơ của tôi
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                        <LogOut className="h-4 w-4 mr-2" />
                        Đăng xuất
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : null}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg text-gray-700"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden bg-white border-t border-gray-200 overflow-hidden"
            >
              <nav className="flex flex-col p-4 space-y-2">
                {user && (
                  <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg mb-2">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold">
                      {user.full_name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{user.full_name}</p>
                      <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs">
                        {getRoleLabel(displayRole)}
                      </Badge>
                    </div>
                  </div>
                )}
                {navigationItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                        isActive
                          ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                          : "text-gray-700 hover:bg-blue-50"
                      }`}
                    >
                      <item.icon className="h-5 w-5" />
                      <span className="font-medium">{item.name}</span>
                    </Link>
                  );
                })}
                {user && (
                  <>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        window.location.href = createPageUrl("UserProfile");
                        setIsMobileMenuOpen(false);
                      }}
                      className="justify-start text-gray-700 hover:bg-blue-50"
                    >
                      <UserIcon className="h-5 w-5 mr-3" />
                      Hồ sơ của tôi
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        handleLogout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <LogOut className="h-5 w-5 mr-3" />
                      Đăng xuất
                    </Button>
                  </>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1"
      >
        {children}
      </motion.main>

      <footer className="bg-white border-t border-gray-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-600">
          <p>© 2025 Cửa Sổ Nghề Nghiệp. Nền tảng hướng nghiệp thông minh.</p>
        </div>
      </footer>
    </div>
  );
}
