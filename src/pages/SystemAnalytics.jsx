import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart
} from "lucide-react";
import { motion } from "framer-motion";
import { BarChart as RechartsBar, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";

export default function SystemAnalytics() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState({
    usersByRole: [],
    testCompletionRate: [],
    careerTrends: [],
    schoolDistribution: [],
    monthlyGrowth: []
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const currentUser = await base44.auth.me();
      
      const isAdmin = currentUser.role === 'admin' || 
                     ['super_admin', 'sysadmin', 'so_gd', 'principal'].includes(currentUser.user_role);
      
      if (!isAdmin) {
        navigate(createPageUrl("Home"));
        return;
      }
      
      setUser(currentUser);
      
      // Load data for analytics
      const [users, testResults, schools, careers] = await Promise.all([
        base44.entities.User.list(),
        base44.entities.TestResult.list(),
        base44.entities.School.list(),
        base44.entities.Career.list()
      ]);
      
      // Process data for charts
      
      // Users by role
      const roleCount = {};
      users.forEach(u => {
        const role = u.user_role || 'other';
        roleCount[role] = (roleCount[role] || 0) + 1;
      });
      const usersByRole = Object.keys(roleCount).map(role => ({
        name: getRoleName(role),
        value: roleCount[role]
      }));
      
      // Test completion by grade
      const gradeCompletion = {};
      users.filter(u => u.user_role === 'student').forEach(u => {
        const grade = u.grade || 'Chưa xác định';
        const completed = testResults.filter(r => r.student_email === u.email && r.status === 'completed').length;
        if (!gradeCompletion[grade]) {
          gradeCompletion[grade] = { total: 0, completed: 0 };
        }
        gradeCompletion[grade].total += 1;
        gradeCompletion[grade].completed += completed > 0 ? 1 : 0;
      });
      
      const testCompletionRate = Object.keys(gradeCompletion).map(grade => ({
        grade: `Lớp ${grade}`,
        completed: gradeCompletion[grade].completed,
        total: gradeCompletion[grade].total,
        rate: Math.round((gradeCompletion[grade].completed / gradeCompletion[grade].total) * 100)
      }));
      
      // Career trends - top suggested careers
      const careerCount = {};
      testResults.forEach(result => {
        if (result.suggested_careers) {
          result.suggested_careers.forEach(career => {
            careerCount[career] = (careerCount[career] || 0) + 1;
          });
        }
      });
      
      const careerTrends = Object.keys(careerCount)
        .sort((a, b) => careerCount[b] - careerCount[a])
        .slice(0, 10)
        .map(career => ({
          name: career,
          count: careerCount[career]
        }));
      
      // School distribution by province
      const provinceCount = {};
      schools.forEach(s => {
        const province = s.province || 'Khác';
        provinceCount[province] = (provinceCount[province] || 0) + 1;
      });
      
      const schoolDistribution = Object.keys(provinceCount).map(province => ({
        name: province,
        value: provinceCount[province]
      }));
      
      // Monthly growth (simulated - you'd calculate from created_date)
      const monthlyGrowth = [
        { month: 'T1', users: 120, tests: 85 },
        { month: 'T2', users: 180, tests: 142 },
        { month: 'T3', users: 250, tests: 198 },
        { month: 'T4', users: 320, tests: 267 },
        { month: 'T5', users: 410, tests: 356 },
        { month: 'T6', users: users.length, tests: testResults.filter(r => r.status === 'completed').length }
      ];
      
      setAnalyticsData({
        usersByRole,
        testCompletionRate,
        careerTrends,
        schoolDistribution,
        monthlyGrowth
      });
      
    } catch (error) {
      console.error("Error loading analytics:", error);
    }
    setLoading(false);
  };

  const getRoleName = (role) => {
    const names = {
      student: 'Học sinh',
      parent: 'Phụ huynh',
      teacher: 'Giáo viên',
      counselor: 'Tư vấn viên',
      principal: 'Hiệu trưởng',
      super_admin: 'Quản trị',
      sysadmin: 'Hệ thống',
      so_gd: 'Sở GD&ĐT'
    };
    return names[role] || role;
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#6366f1', '#f43f5e'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu phân tích...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <BarChart className="w-10 h-10 text-purple-600" />
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Thống Kê & Phân Tích</h1>
              <p className="text-gray-600">Báo cáo chi tiết về hệ thống hướng nghiệp</p>
            </div>
          </div>
        </motion.div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="bg-white border border-gray-200 p-1 rounded-lg mb-6">
            <TabsTrigger value="overview">Tổng quan</TabsTrigger>
            <TabsTrigger value="users">Người dùng</TabsTrigger>
            <TabsTrigger value="tests">Trắc nghiệm</TabsTrigger>
            <TabsTrigger value="careers">Nghề nghiệp</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Tăng trưởng theo tháng</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={analyticsData.monthlyGrowth}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="users" stroke="#3b82f6" name="Người dùng" strokeWidth={2} />
                        <Line type="monotone" dataKey="tests" stroke="#8b5cf6" name="Bài test" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Phân bố trường theo tỉnh</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analyticsData.schoolDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${value}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {analyticsData.schoolDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Phân bố người dùng theo vai trò</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <RechartsBar data={analyticsData.usersByRole}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#3b82f6" name="Số lượng" />
                  </RechartsBar>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tests">
            <Card>
              <CardHeader>
                <CardTitle>Tỷ lệ hoàn thành test theo khối</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <RechartsBar data={analyticsData.testCompletionRate}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="grade" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="completed" fill="#10b981" name="Đã hoàn thành" />
                    <Bar dataKey="total" fill="#e5e7eb" name="Tổng số" />
                  </RechartsBar>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="careers">
            <Card>
              <CardHeader>
                <CardTitle>Top 10 nghề nghiệp được gợi ý nhiều nhất</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <RechartsBar data={analyticsData.careerTrends} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8b5cf6" name="Số lượng gợi ý" />
                  </RechartsBar>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}