
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate, Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import {
  Users,
  School,
  BookOpen,
  Briefcase,
  Building2,
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Plus,
  BarChart,
  FileText,
  Home,
  Menu,
  X as XIcon, // Renamed X to XIcon to avoid conflict with XCircle
  Search,
  LayoutDashboard,
  Save,
  Loader2,
  ArrowLeft // Added ArrowLeft for sidebar group expansion
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminPanel() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [schools, setSchools] = useState([]);
  const [tests, setTests] = useState([]);
  const [careers, setCareers] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSchools: 0,
    totalTests: 0,
    pendingApprovals: 0
  });

  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [showSchoolModal, setShowSchoolModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [showCareerModal, setShowCareerModal] = useState(false);
  const [showUniversityModal, setShowUniversityModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false); // New state for categories
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showSubjectCombinationModal, setShowSubjectCombinationModal] = useState(false); // New state for subject combinations

  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [userForm, setUserForm] = useState({
    full_name: "", email: "", user_role: "student", account_status: "active",
    grade: "", class_name: "", school_id: "", phone: ""
  });
  const [schoolForm, setSchoolForm] = useState({
    school_name: "", school_code: "", school_type: "THPT", province: "",
    district: "", address: "", phone: "", email: "", principal_name: ""
  });
  const [testForm, setTestForm] = useState({
    test_name: "", test_type: "holland", description: "",
    duration_minutes: 20, total_questions: 50, is_active: true
  });
  const [careerForm, setCareerForm] = useState({
    career_name: "", career_code: "", category_id: "", description: "",
    holland_types: [], // Added holland_types
    average_salary: "", job_outlook: "", is_popular: false
  });
  const [universityForm, setUniversityForm] = useState({
    university_name: "", university_code: "", institution_type: "university",
    ownership_type: "public", region: "north", province: "", address: "",
    website: "", phone: "", email: "", description: ""
  });
  const [roleForm, setRoleForm] = useState({
    role_id: "", role_name: "", description: "", permissions: [], status: "active"
  });
  const [permissionForm, setPermissionForm] = useState({
    permission_id: "", permission_name: "", description: "", category: "users"
  });
  const [categories, setCategories] = useState([]); // New state for categories
  const [categoryForm, setCategoryForm] = useState({ // New state for category form
    category_name: "", category_code: "", description: "", icon: "💼",
    color: "#3b82f6", suitable_for_holland: []
  });
  const [subjectCombinationForm, setSubjectCombinationForm] = useState({
    combination_code: "", combination_name: "", group: "A", subjects: [],
    suitable_for_holland: [], related_majors: [], popularity_score: 0
  });
  const [subjectCombinations, setSubjectCombinations] = useState([]);


  useEffect(() => {
    checkAdminAndLoadData();
  }, []);

  const checkAdminAndLoadData = async () => {
    setLoading(true);
    try {
      const currentUser = await base44.auth.me();

      const isAdmin = currentUser.role === 'admin' ||
                     ['super_admin', 'sysadmin', 'so_gd', 'principal'].includes(currentUser.user_role);

      if (!isAdmin) {
        alert("Access denied. Admin privileges required.");
        navigate(createPageUrl("Home"));
        return;
      }

      setUser(currentUser);
      await loadAllData();

    } catch (error) {
      console.error("Error loading admin data:", error);
    }
    setLoading(false);
  };

  const loadAllData = async () => {
    try {
      const [usersData, schoolsData, testsData, careersData, universitiesData, rolesData, permissionsData, categoriesData, combinationsData] = await Promise.all([
        base44.entities.User.list(),
        base44.entities.School.list(),
        base44.entities.CareerTest.list(),
        base44.entities.Career.list(),
        base44.entities.University.list(),
        base44.entities.Role?.list() || Promise.resolve([]),
        base44.entities.Permission?.list() || Promise.resolve([]),
        base44.entities.CareerCategory?.list() || Promise.resolve([]), // New: Load career categories
        base44.entities.SubjectCombination?.list() || Promise.resolve([]) // New: Load subject combinations
      ]);

      setUsers(usersData);
      setSchools(schoolsData);
      setTests(testsData);
      setCareers(careersData);
      setUniversities(universitiesData);
      setRoles(rolesData);
      setPermissions(permissionsData);
      setCategories(categoriesData); // Set new categories state
      setSubjectCombinations(combinationsData); // Set new subject combinations state

      const pending = usersData.filter(u => u.account_status === 'pending').length;
      setStats({
        totalUsers: usersData.length,
        totalSchools: schoolsData.length,
        totalTests: testsData.length,
        pendingApprovals: pending
      });
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  // User CRUD
  const handleCreateUser = () => {
    setEditingItem(null);
    setUserForm({ full_name: "", email: "", user_role: "student", account_status: "active", grade: "", class_name: "", school_id: "", phone: "" });
    setShowUserModal(true);
  };

  const handleEditUser = (userData) => {
    setEditingItem(userData);
    setUserForm({
      full_name: userData.full_name || "",
      email: userData.email || "",
      user_role: userData.user_role || "student",
      account_status: userData.account_status || "active",
      grade: userData.grade || "",
      class_name: userData.class_name || "",
      school_id: userData.school_id || "",
      phone: userData.phone || ""
    });
    setShowUserModal(true);
  };

  const handleSaveUser = async () => {
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await base44.entities.User.update(editingItem.id, userForm);
      } else {
        // Note: Creating users typically requires invite system
        alert("Sử dụng hệ thống mời để thêm người dùng mới.");
        setIsSubmitting(false);
        return;
      }
      await loadAllData();
      setShowUserModal(false);
    } catch (error) {
      console.error("Error saving user:", error);
      alert("Lỗi khi lưu người dùng: " + error.message);
    }
    setIsSubmitting(false);
  };

  const handleApproveUser = async (userId) => {
    try {
      await base44.entities.User.update(userId, { account_status: 'active' });
      await loadAllData();
    } catch (error) {
      console.error("Error approving user:", error);
    }
  };

  const handleRejectUser = async (userId) => {
    try {
      await base44.entities.User.update(userId, { account_status: 'inactive' });
      await loadAllData();
    } catch (error) {
      console.error("Error rejecting user:", error);
    }
  };

  // School CRUD
  const handleCreateSchool = () => {
    setEditingItem(null);
    setSchoolForm({ school_name: "", school_code: "", school_type: "THPT", province: "", district: "", address: "", phone: "", email: "", principal_name: "" });
    setShowSchoolModal(true);
  };

  const handleEditSchool = (school) => {
    setEditingItem(school);
    setSchoolForm({
      school_name: school.school_name || "",
      school_code: school.school_code || "",
      school_type: school.school_type || "THPT",
      province: school.province || "",
      district: school.district || "",
      address: school.address || "",
      phone: school.phone || "",
      email: school.email || "",
      principal_name: school.principal_name || ""
    });
    setShowSchoolModal(true);
  };

  const handleSaveSchool = async () => {
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await base44.entities.School.update(editingItem.id, schoolForm);
      } else {
        await base44.entities.School.create(schoolForm);
      }
      await loadAllData();
      setShowSchoolModal(false);
    } catch (error) {
      console.error("Error saving school:", error);
      alert("Lỗi: " + error.message);
    }
    setIsSubmitting(false);
  };

  // Test CRUD
  const handleCreateTest = () => {
    setEditingItem(null);
    setTestForm({ test_name: "", test_type: "holland", description: "", duration_minutes: 20, total_questions: 50, is_active: true });
    setShowTestModal(true);
  };

  const handleEditTest = (test) => {
    setEditingItem(test);
    setTestForm({
      test_name: test.test_name || "",
      test_type: test.test_type || "holland",
      description: test.description || "",
      duration_minutes: test.duration_minutes || 20,
      total_questions: test.total_questions || 50,
      is_active: test.is_active !== false // Default to true if undefined
    });
    setShowTestModal(true);
  };

  const handleSaveTest = async () => {
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await base44.entities.CareerTest.update(editingItem.id, testForm);
      } else {
        await base44.entities.CareerTest.create(testForm);
      }
      await loadAllData();
      setShowTestModal(false);
    } catch (error) {
      console.error("Error saving test:", error);
      alert("Lỗi: " + error.message);
    }
    setIsSubmitting(false);
  };

  // Category CRUD
  const handleCreateCategory = () => {
    setEditingItem(null);
    setCategoryForm({ category_name: "", category_code: "", description: "", icon: "💼", color: "#3b82f6", suitable_for_holland: [] });
    setShowCategoryModal(true);
  };

  const handleEditCategory = (cat) => {
    setEditingItem(cat);
    setCategoryForm({
      category_name: cat.category_name || "",
      category_code: cat.category_code || "",
      description: cat.description || "",
      icon: cat.icon || "💼",
      color: cat.color || "#3b82f6",
      suitable_for_holland: cat.suitable_for_holland || []
    });
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async () => {
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await base44.entities.CareerCategory.update(editingItem.id, categoryForm);
      } else {
        await base44.entities.CareerCategory.create(categoryForm);
      }
      await loadAllData();
      setShowCategoryModal(false);
    } catch (error) {
      console.error("Error saving category:", error);
      alert("Lỗi: " + error.message);
    }
    setIsSubmitting(false);
  };

  // Career CRUD
  const handleCreateCareer = () => {
    setEditingItem(null);
    setCareerForm({
      career_name: "",
      career_code: "",
      category_id: "",
      description: "",
      holland_types: [], // Initialize as empty array
      average_salary: "",
      job_outlook: "",
      is_popular: false
    });
    setShowCareerModal(true);
  };

  const handleEditCareer = (career) => {
    setEditingItem(career);
    setCareerForm({
      career_name: career.career_name || "",
      career_code: career.career_code || "",
      category_id: career.category_id || "",
      description: career.description || "",
      holland_types: Array.isArray(career.holland_types) ? career.holland_types : [], // Ensure array
      average_salary: career.average_salary || "",
      job_outlook: career.job_outlook || "",
      is_popular: career.is_popular || false
    });
    setShowCareerModal(true);
  };

  const handleSaveCareer = async () => {
    // Validate required fields
    if (!careerForm.career_name || !careerForm.description) {
      alert("Vui lòng điền đầy đủ tên nghề và mô tả!");
      return;
    }

    setIsSubmitting(true);
    try {
      // Prepare clean data
      const cleanData = {
        career_name: careerForm.career_name.trim(),
        career_code: careerForm.career_code?.trim() || "",
        category_id: careerForm.category_id || null, // Ensure null if empty string
        description: careerForm.description.trim(),
        holland_types: Array.isArray(careerForm.holland_types) ? careerForm.holland_types : [],
        required_skills: [], // Add empty array for required fields, if not managed in UI yet
        related_majors: [], // Add empty array for required fields, if not managed in UI yet
        subject_combinations: [], // Add empty array for required fields, if not managed in UI yet
        average_salary: careerForm.average_salary?.trim() || "",
        job_outlook: careerForm.job_outlook?.trim() || "",
        is_popular: Boolean(careerForm.is_popular)
      };

      console.log("Saving career with data:", cleanData);

      if (editingItem) {
        await base44.entities.Career.update(editingItem.id, cleanData);
      } else {
        await base44.entities.Career.create(cleanData);
      }

      await loadAllData();
      setShowCareerModal(false);
      setCareerForm({
        career_name: "",
        career_code: "",
        category_id: "",
        description: "",
        holland_types: [],
        average_salary: "",
        job_outlook: "",
        is_popular: false
      });
    } catch (error) {
      console.error("Error saving career:", error);
      console.error("Error details:", error.response?.data || error.message);
      alert("Lỗi khi lưu nghề nghiệp: " + (error.response?.data?.message || error.message));
    }
    setIsSubmitting(false);
  };

  // University CRUD
  const handleCreateUniversity = () => {
    setEditingItem(null);
    setUniversityForm({
      university_name: "", university_code: "", institution_type: "university",
      ownership_type: "public", region: "north", province: "", address: "",
      website: "", phone: "", email: "", description: ""
    });
    setShowUniversityModal(true);
  };

  const handleEditUniversity = (uni) => {
    setEditingItem(uni);
    setUniversityForm({
      university_name: uni.university_name || "",
      university_code: uni.university_code || "",
      institution_type: uni.institution_type || "university",
      ownership_type: uni.ownership_type || "public",
      region: uni.region || "north",
      province: uni.province || "",
      address: uni.address || "",
      website: uni.website || "",
      phone: uni.phone || "",
      email: uni.email || "",
      description: uni.description || ""
    });
    setShowUniversityModal(true);
  };

  const handleSaveUniversity = async () => {
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await base44.entities.University.update(editingItem.id, universityForm);
      } else {
        await base44.entities.University.create(universityForm);
      }
      await loadAllData();
      setShowUniversityModal(false);
    } catch (error) {
      console.error("Error saving university:", error);
      alert("Lỗi: " + error.message);
    }
    setIsSubmitting(false);
  };

  // Role CRUD
  const handleCreateRole = () => {
    setEditingItem(null);
    setRoleForm({ role_id: "", role_name: "", description: "", permissions: [], status: "active" });
    setShowRoleModal(true);
  };

  const handleEditRole = (role) => {
    setEditingItem(role);
    setRoleForm({
      role_id: role.role_id || "",
      role_name: role.role_name || "",
      description: role.description || "",
      permissions: role.permissions || [],
      status: role.status || "active"
    });
    setShowRoleModal(true);
  };

  const handleSaveRole = async () => {
    setIsSubmitting(true);
    try {
      if (!base44.entities.Role) throw new Error("Role entity is not available.");

      // Validate that roleForm.permissions is an array
      const validatedForm = {
        ...roleForm,
        permissions: Array.isArray(roleForm.permissions) ? roleForm.permissions : []
      };

      if (editingItem) {
        await base44.entities.Role.update(editingItem.id, validatedForm);
      } else {
        await base44.entities.Role.create(validatedForm);
      }
      await loadAllData();
      setShowRoleModal(false);
    } catch (error) {
      console.error("Error saving role:", error);
      alert("Lỗi khi lưu vai trò: " + error.message);
    }
    setIsSubmitting(false);
  };

  const togglePermission = (permId) => {
    setRoleForm(prev => {
      const perms = Array.isArray(prev.permissions) ? prev.permissions : [];
      const newPerms = perms.includes(permId)
        ? perms.filter(p => p !== permId)
        : [...perms, permId];
      return { ...prev, permissions: newPerms };
    });
  };

  // Permission CRUD
  const handleCreatePermission = () => {
    setEditingItem(null);
    setPermissionForm({ permission_id: "", permission_name: "", description: "", category: "users" });
    setShowPermissionModal(true);
  };

  const handleEditPermission = (perm) => {
    setEditingItem(perm);
    setPermissionForm({
      permission_id: perm.permission_id || "",
      permission_name: perm.permission_name || "",
      description: perm.description || "",
      category: perm.category || "users"
    });
    setShowPermissionModal(true);
  };

  const handleSavePermission = async () => {
    setIsSubmitting(true);
    try {
      if (!base44.entities.Permission) throw new Error("Permission entity is not available.");
      if (editingItem) {
        await base44.entities.Permission.update(editingItem.id, permissionForm);
      } else {
        await base44.entities.Permission.create(permissionForm);
      }
      await loadAllData();
      setShowPermissionModal(false);
    } catch (error) {
      console.error("Error saving permission:", error);
      alert("Lỗi khi lưu quyền: " + error.message);
    }
    setIsSubmitting(false);
  };

  // Subject Combination CRUD
  const handleCreateSubjectCombination = () => {
    setEditingItem(null);
    setSubjectCombinationForm({
      combination_code: "", combination_name: "", group: "A", subjects: [],
      suitable_for_holland: [], related_majors: [], popularity_score: 0
    });
    setShowSubjectCombinationModal(true);
  };

  const handleEditSubjectCombination = (combo) => {
    setEditingItem(combo);
    setSubjectCombinationForm({
      combination_code: combo.combination_code || "",
      combination_name: combo.combination_name || "",
      group: combo.group || "A",
      subjects: combo.subjects || [],
      suitable_for_holland: combo.suitable_for_holland || [],
      related_majors: combo.related_majors || [],
      popularity_score: combo.popularity_score || 0
    });
    setShowSubjectCombinationModal(true);
  };

  const handleSaveSubjectCombination = async () => {
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await base44.entities.SubjectCombination.update(editingItem.id, subjectCombinationForm);
      } else {
        await base44.entities.SubjectCombination.create(subjectCombinationForm);
      }
      await loadAllData();
      setShowSubjectCombinationModal(false);
    } catch (error) {
      console.error("Error saving subject combination:", error);
      alert("Lỗi: " + error.message);
    }
    setIsSubmitting(false);
  };

  // Delete handlers
  const confirmDelete = (item, type) => {
    setDeletingItem({ item, type });
    setShowDeleteDialog(true);
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setIsSubmitting(true);
    try {
      const { item, type } = deletingItem;
      switch (type) {
        case 'school':
          await base44.entities.School.delete(item.id);
          break;
        case 'test':
          await base44.entities.CareerTest.delete(item.id);
          break;
        case 'career':
          await base44.entities.Career.delete(item.id);
          break;
        case 'category': // New case for category deletion
          await base44.entities.CareerCategory.delete(item.id);
          break;
        case 'university':
          await base44.entities.University.delete(item.id);
          break;
        case 'subject_combination': // New case for subject combination deletion
          await base44.entities.SubjectCombination.delete(item.id);
          break;
        case 'role':
          if (!base44.entities.Role) throw new Error("Role entity is not available.");
          if (item.is_system) {
            alert("Không thể xóa vai trò hệ thống.");
            setIsSubmitting(false);
            return;
          }
          await base44.entities.Role.delete(item.id);
          break;
        case 'permission':
          if (!base44.entities.Permission) throw new Error("Permission entity is not available.");
          if (item.is_system) {
            alert("Không thể xóa quyền hệ thống.");
            setIsSubmitting(false);
            return;
          }
          await base44.entities.Permission.delete(item.id);
          break;
        default:
          console.warn("Unknown item type for deletion:", type);
      }
      await loadAllData();
      setShowDeleteDialog(false);
      setDeletingItem(null);
    } catch (error) {
      console.error("Error deleting:", error);
      alert("Lỗi khi xóa: " + error.message);
    }
    setIsSubmitting(false);
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      super_admin: 'bg-red-600',
      sysadmin: 'bg-orange-600',
      so_gd: 'bg-yellow-600',
      principal: 'bg-purple-600',
      teacher: 'bg-blue-600',
      counselor: 'bg-green-600',
      student: 'bg-cyan-600',
      parent: 'bg-pink-600'
    };
    return colors[role] || 'bg-gray-600';
  };

  const sidebarItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Tổng quan', view: 'dashboard' },
    { id: 'users', icon: Users, label: 'Người dùng', view: 'users' },
    { id: 'rbac', icon: ShieldCheck, label: 'Phân quyền', view: 'rbac' },
    {
      id: 'schools-group',
      icon: School,
      label: 'Hệ thống trường',
      isGroup: true,
      children: [
        { id: 'schools', label: 'Trường THPT', view: 'schools' },
        { id: 'universities', label: 'Đại học / Cao đẳng', view: 'universities' },
        { id: 'vocational', label: 'Trung cấp nghề', view: 'vocational' },
        { id: 'continuing_ed', label: 'GDTX', view: 'continuing_ed' }
      ]
    },
    { id: 'tests', icon: BookOpen, label: 'Bài test', view: 'tests' },
    { id: 'subject_combinations', icon: BookOpen, label: 'Tổ hợp môn', view: 'subject_combinations' },
    { id: 'categories', icon: Briefcase, label: 'Nhóm ngành', view: 'categories' },
    { id: 'careers', icon: Briefcase, label: 'Nghề nghiệp', view: 'careers' }
  ];

  const [expandedGroups, setExpandedGroups] = useState(['schools-group']);

  const toggleGroup = (groupId) => {
    setExpandedGroups(prev =>
      prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter(u =>
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="w-64 bg-white border-r border-gray-200 shadow-lg flex flex-col fixed h-screen z-30"
          >
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Admin Panel
                </h2>
                <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
                  <XIcon className="w-5 h-5 text-gray-600" />
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">{user?.email}</p>
              <Badge className="mt-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                {user?.role === 'admin' ? 'Admin' : user?.user_role}
              </Badge>
            </div>

            <nav className="flex-1 p-4 overflow-y-auto">
              <div className="space-y-2">
                {sidebarItems.map((item) => {
                  if (item.isGroup) {
                    const isExpanded = expandedGroups.includes(item.id);
                    return (
                      <div key={item.id}>
                        <button
                          onClick={() => toggleGroup(item.id)}
                          className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.label}</span>
                          </div>
                          <motion.div
                            animate={{ rotate: isExpanded ? 90 : 0 }} // Rotate 90 degrees for right arrow to down arrow
                            transition={{ duration: 0.2 }}
                          >
                            <ArrowLeft className="w-4 h-4" /> {/* ArrowLeft is default left, so rotate 90 for down */}
                          </motion.div>
                        </button>
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="ml-4 mt-1 space-y-1 overflow-hidden"
                            >
                              {item.children.map((child) => (
                                <button
                                  key={child.id}
                                  onClick={() => setCurrentView(child.view)}
                                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all text-sm ${
                                    currentView === child.view
                                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                                      : 'text-gray-600 hover:bg-gray-100'
                                  }`}
                                >
                                  <div className="w-2 h-2 rounded-full bg-current" />
                                  <span>{child.label}</span>
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentView(item.view)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                        currentView === item.view
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            <div className="p-4 border-t border-gray-200">
              <Link to={createPageUrl("Home")}>
                <Button variant="outline" className="w-full gap-2">
                  <Home className="w-4 h-4" />
                  Về trang chủ
                </Button>
              </Link>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-20">
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg">
                <Menu className="w-5 h-5 text-gray-600" />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Quản Trị Hệ Thống</h1>
            </div>
            <div className="flex items-center gap-4">
              <Link to={createPageUrl("SystemAnalytics")}>
                <Button variant="outline" className="gap-2">
                  <BarChart className="w-4 h-4" />
                  Thống kê
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* Dashboard View */}
          {currentView === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className="border-2 border-blue-200 hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-gray-600">Tổng người dùng</CardTitle>
                      <Users className="h-5 w-5 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-gray-900">{stats.totalUsers}</div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <Card className="border-2 border-green-200 hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-gray-600">Trường học</CardTitle>
                      <School className="h-5 w-5 text-green-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-gray-900">{stats.totalSchools}</div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <Card className="border-2 border-purple-200 hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-gray-600">Bài test</CardTitle>
                      <BookOpen className="h-5 w-5 text-purple-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-gray-900">{stats.totalTests}</div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Card className="border-2 border-orange-200 hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-gray-600">Chờ duyệt</CardTitle>
                      <AlertTriangle className="h-5 w-5 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-gray-900">{stats.pendingApprovals}</div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Thao tác nhanh</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <Button onClick={() => setCurrentView('users')} className="h-20 bg-blue-600 hover:bg-blue-700">
                      <Users className="w-5 h-5 mr-2" />
                      Quản lý người dùng
                    </Button>
                    <Button onClick={() => setCurrentView('rbac')} className="h-20 bg-purple-600 hover:bg-purple-700">
                      <ShieldCheck className="w-5 h-5 mr-2" />
                      Phân quyền
                    </Button>
                    <Button onClick={() => setCurrentView('schools')} className="h-20 bg-green-600 hover:bg-green-700">
                      <School className="w-5 h-5 mr-2" />
                      Quản lý trường
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Users View */}
          {currentView === 'users' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Quản lý người dùng</CardTitle>
                  <Button onClick={handleCreateUser} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Mời người dùng
                  </Button>
                </div>
                <div className="mt-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Tìm kiếm người dùng..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredUsers.map((u) => (
                    <div key={u.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold">
                          {u.full_name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{u.full_name}</p>
                          <p className="text-sm text-gray-600">{u.email}</p>
                          <div className="flex gap-2 mt-1">
                            <Badge className={getRoleBadgeColor(u.user_role)}>
                              {u.user_role}
                            </Badge>
                            <Badge className={u.account_status === 'active' ? 'bg-green-600' : 'bg-yellow-600'}>
                              {u.account_status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {u.account_status === 'pending' && (
                          <>
                            <Button size="sm" onClick={() => handleApproveUser(u.id)} className="bg-green-600 hover:bg-green-700">
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Duyệt
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleRejectUser(u.id)}>
                              <XCircle className="w-4 h-4 mr-1" />
                              Từ chối
                            </Button>
                          </>
                        )}
                        <Button size="sm" variant="outline" onClick={() => handleEditUser(u)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* RBAC View */}
          {currentView === 'rbac' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Quản lý vai trò (Roles)</CardTitle>
                    <Button onClick={handleCreateRole} className="bg-purple-600 hover:bg-purple-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Thêm vai trò
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    {roles.map((role) => (
                      <Card key={role.id} className="border-2 border-purple-100">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="font-bold text-lg text-gray-900">{role.role_name}</h3>
                              <p className="text-sm text-gray-600">{role.description}</p>
                            </div>
                            <Badge className={getRoleBadgeColor(role.role_id)}>{role.role_id}</Badge>
                          </div>
                          <div className="mb-4">
                            <p className="text-xs font-semibold text-gray-700 mb-2">Quyền hạn:</p>
                            <div className="flex flex-wrap gap-1">
                              {role.permissions?.slice(0, 3).map((perm, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">{perm}</Badge>
                              ))}
                              {role.permissions?.length > 3 && (
                                <Badge variant="outline" className="text-xs">+{role.permissions.length - 3}</Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEditRole(role)}>
                              <Edit className="w-3 h-3 mr-1" />
                              Sửa
                            </Button>
                            {!role.is_system && (
                              <Button size="sm" variant="outline" className="text-red-600" onClick={() => confirmDelete(role, 'role')}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Quyền hạn (Permissions)</CardTitle>
                    <Button onClick={handleCreatePermission} className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Thêm quyền
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {permissions.map((perm) => (
                      <div key={perm.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-semibold text-gray-900">{perm.permission_name}</p>
                          <p className="text-sm text-gray-600">{perm.description}</p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="outline" className="text-xs">{perm.permission_id}</Badge>
                            <Badge className="text-xs">{perm.category}</Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleEditPermission(perm)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          {!perm.is_system && (
                            <Button size="sm" variant="outline" className="text-red-600" onClick={() => confirmDelete(perm, 'permission')}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Career Categories View */}
          {currentView === 'categories' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Quản lý nhóm ngành nghề ({categories.length})</CardTitle>
                  <Button onClick={handleCreateCategory} className="bg-indigo-600 hover:bg-indigo-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm nhóm ngành
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map((cat) => {
                    const categoryCareers = careers.filter(c => c.category_id === cat.id);

                    return (
                      <Card
                        key={cat.id}
                        className="border-2 hover:shadow-lg transition-all cursor-pointer group"
                        style={{ borderColor: cat.color + '40' }}
                        onClick={() => setCurrentView('careers')}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="text-4xl">{cat.icon}</div>
                              <div>
                                <h3 className="font-bold text-lg text-gray-900 group-hover:text-purple-600 transition-colors">
                                  {cat.category_name}
                                </h3>
                                <Badge variant="outline">{cat.category_code}</Badge>
                              </div>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-4">{cat.description}</p>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Briefcase className="w-4 h-4 text-gray-500" />
                              <span className="text-sm font-semibold text-gray-700">
                                {categoryCareers.length} nghề
                              </span>
                            </div>

                            {cat.suitable_for_holland && cat.suitable_for_holland.length > 0 && (
                              <div className="flex gap-1">
                                {cat.suitable_for_holland.map((h, idx) => (
                                  <Badge key={idx} style={{ backgroundColor: cat.color }} className="text-white text-xs">
                                    {h}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex gap-2 mt-4" onClick={(e) => e.stopPropagation()}>
                            <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEditCategory(cat)}>
                              <Edit className="w-3 h-3 mr-1" />
                              Sửa
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-600" onClick={() => confirmDelete(cat, 'category')}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Schools View */}
          {currentView === 'schools' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Quản lý trường học</CardTitle>
                  <Button onClick={handleCreateSchool} className="bg-green-600 hover:bg-green-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm trường
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {schools.map((school) => (
                    <div key={school.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">{school.school_name}</p>
                        <p className="text-sm text-gray-600">{school.school_code} - {school.province}</p>
                        <Badge className="mt-1">{school.school_type}</Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEditSchool(school)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600" onClick={() => confirmDelete(school, 'school')}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tests View - Enhanced */}
          {currentView === 'tests' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Quản lý bài test</CardTitle>
                  <Button onClick={handleCreateTest} className="bg-purple-600 hover:bg-purple-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Tạo bài test
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {tests.map((test) => (
                    <Card
                      key={test.id}
                      className="border-2 border-purple-100 hover:shadow-xl transition-all cursor-pointer group"
                      onClick={() => window.location.href = createPageUrl(`TestDetail?id=${test.id}`)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="font-bold text-lg text-gray-900 group-hover:text-purple-600 transition-colors">
                              {test.test_name}
                            </h3>
                            <Badge className="mt-2">{test.test_type}</Badge>
                          </div>
                          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                            <Button size="sm" variant="ghost" onClick={() => handleEditTest(test)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" className="text-red-600" onClick={() => confirmDelete(test, 'test')}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{test.description}</p>
                        <div className="flex gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            📝 {test.questions?.length || 0} câu
                          </span>
                          <span className="flex items-center gap-1">
                            ⏱️ {test.duration_minutes} phút
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Subject Combinations View */}
          {currentView === 'subject_combinations' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Quản lý tổ hợp môn ({subjectCombinations.length})</CardTitle>
                  <Button onClick={handleCreateSubjectCombination} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm tổ hợp môn
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Group by Group */}
                {['A', 'B', 'C', 'D', 'Năng khiếu'].map(group => {
                  const groupCombinations = subjectCombinations.filter(c => c.group === group);
                  if (groupCombinations.length === 0) return null;

                  const groupIcons = {
                    "A": "🔬",
                    "B": "🧬",
                    "C": "📚",
                    "D": "🌍",
                    "Năng khiếu": "🎨"
                  };

                  return (
                    <div key={group} className="mb-8">
                      <div className="flex items-center gap-3 mb-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                        <span className="text-3xl">{groupIcons[group]}</span>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900">Khối {group}</h3>
                        </div>
                        <Badge className="bg-blue-600">{groupCombinations.length} tổ hợp</Badge>
                      </div>

                      <div className="space-y-3 ml-4">
                        {groupCombinations.map((combo) => (
                          <div key={combo.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <Badge className="bg-blue-600 font-bold">{combo.combination_code}</Badge>
                                <span className="font-semibold text-gray-900">{combo.combination_name}</span>
                              </div>
                              <div className="flex flex-wrap gap-2 mb-2">
                                {combo.subjects?.map((subject, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">{subject}</Badge>
                                ))}
                              </div>
                              {combo.suitable_for_holland && combo.suitable_for_holland.length > 0 && (
                                <div className="flex gap-1">
                                  <span className="text-xs text-gray-500">Holland:</span>
                                  {combo.suitable_for_holland.map((h, idx) => (
                                    <Badge key={idx} className="bg-purple-600 text-xs">{h}</Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => handleEditSubjectCombination(combo)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" className="text-red-600" onClick={() => confirmDelete(combo, 'subject_combination')}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {subjectCombinations.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <p>Chưa có tổ hợp môn nào. Hãy thêm tổ hợp đầu tiên!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Careers View - Enhanced with Categories */}
          {currentView === 'careers' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Quản lý nghề nghiệp ({careers.length})</CardTitle>
                  <div className="flex gap-2">
                    <Button onClick={() => setCurrentView('categories')} variant="outline">
                      <Briefcase className="w-4 h-4 mr-2" />
                      Quản lý nhóm ngành
                    </Button>
                    <Button onClick={handleCreateCareer} className="bg-orange-600 hover:bg-orange-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Thêm nghề nghiệp
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Group by Categories */}
                {categories.map(category => {
                  const categoryCareers = careers.filter(c => c.category_id === category.id);
                  if (categoryCareers.length === 0) return null;

                  return (
                    <div key={category.id} className="mb-8">
                      <div className="flex items-center gap-3 mb-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border-l-4" style={{ borderColor: category.color }}>
                        <span className="text-3xl">{category.icon}</span>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900">{category.category_name}</h3>
                          <p className="text-sm text-gray-600">{category.description}</p>
                        </div>
                        <Badge style={{ backgroundColor: category.color }} className="text-white">
                          {categoryCareers.length} nghề
                        </Badge>
                      </div>

                      <div className="grid md:grid-cols-2 gap-3 ml-4">
                        {categoryCareers.map((career) => (
                          <div key={career.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all">
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900">{career.career_name}</p>
                              <p className="text-sm text-gray-600 line-clamp-1">{career.description}</p>
                              <div className="flex gap-2 mt-2">
                                {career.holland_types && career.holland_types.map((type, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">{type}</Badge>
                                ))}
                                {career.is_popular && <Badge className="bg-orange-600 text-xs">Hot</Badge>}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => handleEditCareer(career)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" className="text-red-600" onClick={() => confirmDelete(career, 'career')}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {/* Uncategorized Careers */}
                {careers.filter(c => !c.category_id).length > 0 && (
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-4 p-4 bg-gray-100 rounded-lg">
                      <span className="text-3xl">📋</span>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Chưa phân loại</h3>
                        <p className="text-sm text-gray-600">Các nghề chưa được gán vào nhóm</p>
                      </div>
                      <Badge className="bg-gray-600">
                        {careers.filter(c => !c.category_id).length} nghề
                      </Badge>
                    </div>

                    <div className="space-y-3 ml-4">
                      {careers.filter(c => !c.category_id).map((career) => (
                        <div key={career.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-semibold text-gray-900">{career.career_name}</p>
                            <p className="text-sm text-gray-600 line-clamp-1">{career.description}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEditCareer(career)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-600" onClick={() => confirmDelete(career, 'career')}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Universities View - All Institution Types */}
          {(currentView === 'universities' || currentView === 'vocational' || currentView === 'continuing_ed') && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {currentView === 'universities' && 'Quản lý Đại học / Cao đẳng'}
                    {currentView === 'vocational' && 'Quản lý Trung cấp nghề'}
                    {currentView === 'continuing_ed' && 'Quản lý Giáo dục thường xuyên'}
                  </CardTitle>
                  <Button onClick={handleCreateUniversity} className="bg-cyan-600 hover:bg-cyan-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm trường
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Filter universities based on view */}
                {['university', 'college', 'vocational', 'continuing_education'].map(type => {
                  // Filter based on current view
                  let shouldShow = false;
                  if (currentView === 'universities' && (type === 'university' || type === 'college')) shouldShow = true;
                  if (currentView === 'vocational' && type === 'vocational') shouldShow = true;
                  if (currentView === 'continuing_ed' && type === 'continuing_education') shouldShow = true;

                  if (!shouldShow) return null;

                  const typeUniversities = universities.filter(u => u.institution_type === type);
                  if (typeUniversities.length === 0) return null;

                  const typeLabels = {
                    university: 'Đại học',
                    college: 'Cao đẳng',
                    vocational: 'Trung cấp nghề',
                    continuing_education: 'Giáo dục thường xuyên'
                  };

                  return (
                    <div key={type} className="mb-8">
                      <div className="flex items-center gap-3 mb-4 p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg">
                        <Building2 className="w-6 h-6 text-cyan-600" />
                        <h3 className="text-xl font-bold text-gray-900">{typeLabels[type]}</h3>
                        <Badge className="bg-cyan-600">{typeUniversities.length} trường</Badge>
                      </div>

                      {/* Group by Region */}
                      {['north', 'central', 'south'].map(region => {
                        const regionUniversities = typeUniversities.filter(u => u.region === region);
                        if (regionUniversities.length === 0) return null;

                        const regionLabels = {
                          north: '🔵 Miền Bắc',
                          central: '🟡 Miền Trung',
                          south: '🔴 Miền Nam'
                        };

                        return (
                          <div key={region} className="mb-6 ml-4">
                            <h4 className="font-semibold text-gray-700 mb-3">{regionLabels[region]} ({regionUniversities.length})</h4>
                            <div className="grid md:grid-cols-2 gap-3">
                              {regionUniversities.map((uni) => (
                                <div key={uni.id} className="p-4 bg-white rounded-lg border border-gray-200 hover:border-cyan-300 hover:shadow-md transition-all">
                                  <div className="flex items-start justify-between mb-2">
                                    <div className="flex-1">
                                      <p className="font-semibold text-gray-900">{uni.university_name}</p>
                                      <p className="text-sm text-gray-600">{uni.province}</p>
                                      <div className="flex gap-2 mt-2">
                                        <Badge variant="outline" className="text-xs">{uni.ownership_type}</Badge>
                                        {uni.ranking_national && (
                                          <Badge className="bg-yellow-600 text-xs">Top {uni.ranking_national}</Badge>
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex gap-2">
                                      <Button size="sm" variant="outline" onClick={() => handleEditUniversity(uni)}>
                                        <Edit className="w-4 h-4" />
                                      </Button>
                                      <Button size="sm" variant="outline" className="text-red-600" onClick={() => confirmDelete(uni, 'university')}>
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}

                {universities.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <p>Chưa có trường nào. Hãy thêm trường đầu tiên!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Analytics View - Redirect to SystemAnalytics */}
          {currentView === 'analytics' && (
            <Card>
              <CardContent className="p-12 text-center">
                <BarChart className="w-16 h-16 mx-auto mb-4 text-purple-600" />
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Thống kê & Phân tích</h3>
                <p className="text-gray-600 mb-6">
                  Xem báo cáo chi tiết và phân tích dữ liệu hệ thống
                </p>
                <Link to={createPageUrl("SystemAnalytics")}>
                  <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                    <BarChart className="w-4 h-4 mr-2" />
                    Xem thống kê chi tiết
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Audit Log View */}
          {currentView === 'audit' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-6 h-6" />
                  Nhật ký hệ thống
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-gray-500">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p>Tính năng nhật ký hệ thống đang được phát triển</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* User Modal */}
      <Dialog open={showUserModal} onOpenChange={setShowUserModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Sửa người dùng' : 'Thêm người dùng'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="full_name">Họ và tên *</Label>
                <Input id="full_name" value={userForm.full_name} onChange={(e) => setUserForm({...userForm, full_name: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input id="email" type="email" value={userForm.email} onChange={(e) => setUserForm({...userForm, email: e.target.value})} disabled={!!editingItem} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="user_role">Vai trò</Label>
                <Select value={userForm.user_role} onValueChange={(value) => setUserForm({...userForm, user_role: value})}>
                  <SelectTrigger id="user_role">
                    <SelectValue placeholder="Chọn vai trò" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Học sinh</SelectItem>
                    <SelectItem value="parent">Phụ huynh</SelectItem>
                    <SelectItem value="teacher">Giáo viên</SelectItem>
                    <SelectItem value="counselor">Tư vấn viên</SelectItem>
                    <SelectItem value="principal">Hiệu trưởng</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="account_status">Trạng thái</Label>
                <Select value={userForm.account_status} onValueChange={(value) => setUserForm({...userForm, account_status: value})}>
                  <SelectTrigger id="account_status">
                    <SelectValue placeholder="Chọn trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Chờ duyệt</SelectItem>
                    <SelectItem value="active">Hoạt động</SelectItem>
                    <SelectItem value="inactive">Ngừng hoạt động</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {/* Additional user fields if needed */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="grade">Khối</Label>
                <Input id="grade" value={userForm.grade} onChange={(e) => setUserForm({...userForm, grade: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="class_name">Lớp</Label>
                <Input id="class_name" value={userForm.class_name} onChange={(e) => setUserForm({...userForm, class_name: e.target.value})} />
              </div>
            </div>
            <div>
              <Label htmlFor="phone">Số điện thoại</Label>
              <Input id="phone" value={userForm.phone} onChange={(e) => setUserForm({...userForm, phone: e.target.value})} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUserModal(false)}>Hủy</Button>
            <Button onClick={handleSaveUser} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* School Modal */}
      <Dialog open={showSchoolModal} onOpenChange={setShowSchoolModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Sửa trường học' : 'Thêm trường học'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="school_name">Tên trường *</Label>
                <Input id="school_name" value={schoolForm.school_name} onChange={(e) => setSchoolForm({...schoolForm, school_name: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="school_code">Mã trường *</Label>
                <Input id="school_code" value={schoolForm.school_code} onChange={(e) => setSchoolForm({...schoolForm, school_code: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="school_type">Loại trường</Label>
                <Select value={schoolForm.school_type} onValueChange={(value) => setSchoolForm({...schoolForm, school_type: value})}>
                  <SelectTrigger id="school_type">
                    <SelectValue placeholder="Chọn loại trường" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="THCS">THCS</SelectItem>
                    <SelectItem value="THPT">THPT</SelectItem>
                    <SelectItem value="THCS_THPT">THCS & THPT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="province">Tỉnh/TP *</Label>
                <Input id="province" value={schoolForm.province} onChange={(e) => setSchoolForm({...schoolForm, province: e.target.value})} />
              </div>
            </div>
            <div>
              <Label htmlFor="district">Quận/Huyện</Label>
              <Input id="district" value={schoolForm.district} onChange={(e) => setSchoolForm({...schoolForm, district: e.target.value})} />
            </div>
            <div>
              <Label htmlFor="address">Địa chỉ</Label>
              <Input id="address" value={schoolForm.address} onChange={(e) => setSchoolForm({...schoolForm, address: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">SĐT</Label>
                <Input id="phone" value={schoolForm.phone} onChange={(e) => setSchoolForm({...schoolForm, phone: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={schoolForm.email} onChange={(e) => setSchoolForm({...schoolForm, email: e.target.value})} />
              </div>
            </div>
            <div>
              <Label htmlFor="principal_name">Tên hiệu trưởng</Label>
              <Input id="principal_name" value={schoolForm.principal_name} onChange={(e) => setSchoolForm({...schoolForm, principal_name: e.target.value})} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSchoolModal(false)}>Hủy</Button>
            <Button onClick={handleSaveSchool} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Test Modal */}
      <Dialog open={showTestModal} onOpenChange={setShowTestModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Sửa bài test' : 'Tạo bài test mới'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div>
              <Label htmlFor="test_name">Tên bài test *</Label>
              <Input id="test_name" value={testForm.test_name} onChange={(e) => setTestForm({...testForm, test_name: e.target.value})} />
            </div>
            <div>
              <Label htmlFor="test_type">Loại test</Label>
              <Select value={testForm.test_type} onValueChange={(value) => setTestForm({...testForm, test_type: value})}>
                <SelectTrigger id="test_type">
                  <SelectValue placeholder="Chọn loại test" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="holland">Holland RIASEC</SelectItem>
                  <SelectItem value="mbti">MBTI</SelectItem>
                  <SelectItem value="gardner">Gardner MI</SelectItem>
                  <SelectItem value="big_five">Big Five</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="description">Mô tả</Label>
              <Textarea id="description" value={testForm.description} onChange={(e) => setTestForm({...testForm, description: e.target.value})} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="duration_minutes">Thời gian (phút)</Label>
                <Input id="duration_minutes" type="number" value={testForm.duration_minutes} onChange={(e) => setTestForm({...testForm, duration_minutes: parseInt(e.target.value) || 0})} />
              </div>
              <div>
                <Label htmlFor="total_questions">Số câu hỏi</Label>
                <Input id="total_questions" type="number" value={testForm.total_questions} onChange={(e) => setTestForm({...testForm, total_questions: parseInt(e.target.value) || 0})} />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <input
                id="is_active"
                type="checkbox"
                checked={testForm.is_active}
                onChange={(e) => setTestForm({...testForm, is_active: e.target.checked})}
                className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
              />
              <Label htmlFor="is_active">Hoạt động</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTestModal(false)}>Hủy</Button>
            <Button onClick={handleSaveTest} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Category Modal */}
      <Dialog open={showCategoryModal} onOpenChange={setShowCategoryModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Sửa nhóm ngành' : 'Thêm nhóm ngành'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tên nhóm ngành *</Label>
                <Input value={categoryForm.category_name} onChange={(e) => setCategoryForm({...categoryForm, category_name: e.target.value})} />
              </div>
              <div>
                <Label>Mã nhóm *</Label>
                <Input value={categoryForm.category_code} onChange={(e) => setCategoryForm({...categoryForm, category_code: e.target.value})} />
              </div>
            </div>
            <div>
              <Label>Mô tả</Label>
              <Textarea value={categoryForm.description} onChange={(e) => setCategoryForm({...categoryForm, description: e.target.value})} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Icon (emoji)</Label>
                <Input value={categoryForm.icon} onChange={(e) => setCategoryForm({...categoryForm, icon: e.target.value})} placeholder="💼" />
              </div>
              <div>
                <Label>Màu</Label>
                <Input type="color" value={categoryForm.color} onChange={(e) => setCategoryForm({...categoryForm, color: e.target.value})} />
              </div>
            </div>
            <div>
              <Label>Phù hợp Holland (comma-separated)</Label>
              <Input
                value={categoryForm.suitable_for_holland.join(', ')}
                onChange={(e) => setCategoryForm({...categoryForm, suitable_for_holland: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})}
                placeholder="R, I, A"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCategoryModal(false)}>Hủy</Button>
            <Button onClick={handleSaveCategory} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Career Modal - Enhanced */}
      <Dialog open={showCareerModal} onOpenChange={setShowCareerModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Sửa nghề nghiệp' : 'Thêm nghề nghiệp'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tên nghề nghiệp *</Label>
                <Input
                  value={careerForm.career_name}
                  onChange={(e) => setCareerForm({...careerForm, career_name: e.target.value})}
                  placeholder="VD: Lập trình viên"
                />
              </div>
              <div>
                <Label>Mã nghề</Label>
                <Input
                  value={careerForm.career_code}
                  onChange={(e) => setCareerForm({...careerForm, career_code: e.target.value})}
                  placeholder="VD: IT001"
                />
              </div>
            </div>

            <div>
              <Label>Nhóm ngành</Label>
              <Select value={careerForm.category_id || ""} onValueChange={(value) => setCareerForm({...careerForm, category_id: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn nhóm ngành (không bắt buộc)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Không chọn</SelectItem> {/* Use empty string for null */}
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.icon} {cat.category_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Nhóm Holland (comma-separated)</Label>
              <Input
                value={Array.isArray(careerForm.holland_types) ? careerForm.holland_types.join(', ') : ''}
                onChange={(e) => {
                  const types = e.target.value.split(',').map(s => s.trim().toUpperCase()).filter(s => s.length > 0);
                  setCareerForm({...careerForm, holland_types: types});
                }}
                placeholder="VD: R, I, A"
              />
              <p className="text-xs text-gray-500 mt-1">R (Realistic), I (Investigative), A (Artistic), S (Social), E (Enterprising), C (Conventional)</p>
            </div>

            <div>
              <Label>Mô tả *</Label>
              <Textarea
                value={careerForm.description}
                onChange={(e) => setCareerForm({...careerForm, description: e.target.value})}
                rows={3}
                placeholder="Mô tả chi tiết về nghề nghiệp"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Mức lương TB</Label>
                <Input
                  value={careerForm.average_salary}
                  onChange={(e) => setCareerForm({...careerForm, average_salary: e.target.value})}
                  placeholder="VD: 15-30 triệu VNĐ/tháng"
                />
              </div>
              <div>
                <Label>Triển vọng</Label>
                <Input
                  value={careerForm.job_outlook}
                  onChange={(e) => setCareerForm({...careerForm, job_outlook: e.target.value})}
                  placeholder="VD: Rất cao"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={careerForm.is_popular}
                onChange={(e) => setCareerForm({...careerForm, is_popular: e.target.checked})}
                className="h-4 w-4 text-orange-600"
              />
              <Label>Nghề phổ biến / Hot</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCareerModal(false)}>Hủy</Button>
            <Button onClick={handleSaveCareer} disabled={isSubmitting || !careerForm.career_name || !careerForm.description}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* University Modal */}
      <Dialog open={showUniversityModal} onOpenChange={setShowUniversityModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Sửa trường' : 'Thêm trường'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tên trường *</Label>
                <Input value={universityForm.university_name} onChange={(e) => setUniversityForm({...universityForm, university_name: e.target.value})} />
              </div>
              <div>
                <Label>Mã trường</Label>
                <Input value={universityForm.university_code} onChange={(e) => setUniversityForm({...universityForm, university_code: e.target.value})} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Loại hình *</Label>
                <Select value={universityForm.institution_type} onValueChange={(value) => setUniversityForm({...universityForm, institution_type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="university">Đại học</SelectItem>
                    <SelectItem value="college">Cao đẳng</SelectItem>
                    <SelectItem value="vocational">Trung cấp nghề</SelectItem>
                    <SelectItem value="continuing_education">Giáo dục thường xuyên</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Sở hữu</Label>
                <Select value={universityForm.ownership_type} onValueChange={(value) => setUniversityForm({...universityForm, ownership_type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Công lập</SelectItem>
                    <SelectItem value="private">Tư thục</SelectItem>
                    <SelectItem value="international">Quốc tế</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Miền *</Label>
                <Select value={universityForm.region} onValueChange={(value) => setUniversityForm({...universityForm, region: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="north">🔵 Miền Bắc</SelectItem>
                    <SelectItem value="central">🟡 Miền Trung</SelectItem>
                    <SelectItem value="south">🔴 Miền Nam</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Tỉnh/TP *</Label>
              <Input value={universityForm.province} onChange={(e) => setUniversityForm({...universityForm, province: e.target.value})} />
            </div>

            <div>
              <Label>Địa chỉ</Label>
              <Input value={universityForm.address} onChange={(e) => setUniversityForm({...universityForm, address: e.target.value})} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Website</Label>
                <Input value={universityForm.website} onChange={(e) => setUniversityForm({...universityForm, website: e.target.value})} placeholder="https://..." />
              </div>
              <div>
                <Label>Số điện thoại</Label>
                <Input value={universityForm.phone} onChange={(e) => setUniversityForm({...universityForm, phone: e.target.value})} />
              </div>
            </div>

            <div>
              <Label>Email</Label>
              <Input type="email" value={universityForm.email} onChange={(e) => setUniversityForm({...universityForm, email: e.target.value})} />
            </div>

            <div>
              <Label>Giới thiệu</Label>
              <Textarea value={universityForm.description} onChange={(e) => setUniversityForm({...universityForm, description: e.target.value})} rows={4} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUniversityModal(false)}>Hủy</Button>
            <Button onClick={handleSaveUniversity} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role Modal - Enhanced with Permission Selection */}
      <Dialog open={showRoleModal} onOpenChange={setShowRoleModal}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Sửa vai trò' : 'Thêm vai trò'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>ID vai trò *</Label>
                <Input value={roleForm.role_id} onChange={(e) => setRoleForm({...roleForm, role_id: e.target.value})} disabled={!!editingItem} />
              </div>
              <div>
                <Label>Tên vai trò *</Label>
                <Input value={roleForm.role_name} onChange={(e) => setRoleForm({...roleForm, role_name: e.target.value})} />
              </div>
            </div>
            <div>
              <Label>Mô tả</Label>
              <Textarea value={roleForm.description} onChange={(e) => setRoleForm({...roleForm, description: e.target.value})} rows={2} />
            </div>
            <div>
              <Label className="mb-3 block">Quyền hạn</Label>
              <div className="border border-gray-200 rounded-lg p-4 max-h-60 overflow-y-auto space-y-2">
                {permissions.length > 0 ? (
                  permissions.map(perm => (
                    <div key={perm.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                      <input
                        type="checkbox"
                        id={`perm-${perm.id}`}
                        checked={Array.isArray(roleForm.permissions) && roleForm.permissions.includes(perm.permission_id)}
                        onChange={() => togglePermission(perm.permission_id)}
                        className="h-4 w-4 text-purple-600"
                      />
                      <Label htmlFor={`perm-${perm.id}`} className="flex-1 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">{perm.category}</Badge>
                          <span className="font-medium">{perm.permission_name}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{perm.description}</p>
                      </Label>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">Chưa có quyền hạn nào. Hãy tạo quyền trước.</p>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Đã chọn: {Array.isArray(roleForm.permissions) ? roleForm.permissions.length : 0} quyền
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRoleModal(false)}>Hủy</Button>
            <Button onClick={handleSaveRole} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Permission Modal */}
      <Dialog open={showPermissionModal} onOpenChange={setShowPermissionModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Sửa quyền' : 'Thêm quyền'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div>
              <Label htmlFor="permission_id">ID quyền *</Label>
              <Input id="permission_id" value={permissionForm.permission_id} onChange={(e) => setPermissionForm({...permissionForm, permission_id: e.target.value})} disabled={!!editingItem} />
            </div>
            <div>
              <Label htmlFor="permission_name">Tên quyền *</Label>
              <Input id="permission_name" value={permissionForm.permission_name} onChange={(e) => setPermissionForm({...permissionForm, permission_name: e.target.value})} />
            </div>
            <div>
              <Label htmlFor="perm_description">Mô tả</Label>
              <Textarea id="perm_description" value={permissionForm.description} onChange={(e) => setPermissionForm({...permissionForm, description: e.target.value})} rows={2} />
            </div>
            <div>
              <Label htmlFor="category">Nhóm quyền</Label>
              <Select value={permissionForm.category} onValueChange={(value) => setPermissionForm({...permissionForm, category: value})}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Chọn nhóm quyền" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="users">Users</SelectItem>
                  <SelectItem value="schools">Schools</SelectItem>
                  <SelectItem value="tests">Tests</SelectItem>
                  <SelectItem value="careers">Careers</SelectItem>
                  <SelectItem value="reports">Reports</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPermissionModal(false)}>Hủy</Button>
            <Button onClick={handleSavePermission} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Subject Combination Modal */}
      <Dialog open={showSubjectCombinationModal} onOpenChange={setShowSubjectCombinationModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Sửa tổ hợp môn' : 'Thêm tổ hợp môn'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Mã tổ hợp *</Label>
                <Input
                  value={subjectCombinationForm.combination_code}
                  onChange={(e) => setSubjectCombinationForm({...subjectCombinationForm, combination_code: e.target.value})}
                  placeholder="VD: A00"
                />
              </div>
              <div>
                <Label>Khối *</Label>
                <Select value={subjectCombinationForm.group} onValueChange={(value) => setSubjectCombinationForm({...subjectCombinationForm, group: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">Khối A</SelectItem>
                    <SelectItem value="B">Khối B</SelectItem>
                    <SelectItem value="C">Khối C</SelectItem>
                    <SelectItem value="D">Khối D</SelectItem>
                    <SelectItem value="Năng khiếu">Năng khiếu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Tên tổ hợp *</Label>
              <Input
                value={subjectCombinationForm.combination_name}
                onChange={(e) => setSubjectCombinationForm({...subjectCombinationForm, combination_name: e.target.value})}
                placeholder="VD: Toán - Lý - Hóa"
              />
            </div>

            <div>
              <Label>Các môn (comma-separated) *</Label>
              <Input
                value={subjectCombinationForm.subjects.join(', ')}
                onChange={(e) => setSubjectCombinationForm({...subjectCombinationForm, subjects: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})}
                placeholder="Toán, Vật lý, Hóa học"
              />
            </div>

            <div>
              <Label>Phù hợp Holland (comma-separated)</Label>
              <Input
                value={subjectCombinationForm.suitable_for_holland.join(', ')}
                onChange={(e) => setSubjectCombinationForm({...subjectCombinationForm, suitable_for_holland: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})}
                placeholder="R, I, A"
              />
            </div>

            <div>
              <Label>Ngành liên quan (comma-separated)</Label>
              <Textarea
                value={subjectCombinationForm.related_majors.join(', ')}
                onChange={(e) => setSubjectCombinationForm({...subjectCombinationForm, related_majors: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})}
                placeholder="Kỹ thuật, Công nghệ, Khoa học tự nhiên"
                rows={2}
              />
            </div>

            <div>
              <Label>Điểm phổ biến (0-100)</Label>
              <Input
                type="number"
                value={subjectCombinationForm.popularity_score}
                onChange={(e) => setSubjectCombinationForm({...subjectCombinationForm, popularity_score: parseInt(e.target.value) || 0})}
                min={0}
                max={100}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSubjectCombinationModal(false)}>Hủy</Button>
            <Button onClick={handleSaveSubjectCombination} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa mục này? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
              Xóa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
