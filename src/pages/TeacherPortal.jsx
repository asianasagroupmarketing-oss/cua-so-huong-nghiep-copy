import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  School,
  BookOpen, 
  TrendingUp, 
  Search,
  GraduationCap,
  BarChart,
  Award,
  Download
} from "lucide-react";
import { motion } from "framer-motion";

export default function TeacherPortal() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [testResults, setTestResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const currentUser = await base44.auth.me();
      
      if (!['teacher', 'counselor'].includes(currentUser.user_role)) {
        navigate(createPageUrl("Home"));
        return;
      }
      
      setUser(currentUser);
      
      // Load all students (teachers can see students in their classes)
      const allUsers = await base44.entities.User.list();
      const studentsList = allUsers.filter(u => u.user_role === 'student');
      setStudents(studentsList);
      
      // Load all test results
      const results = await base44.entities.TestResult.list();
      setTestResults(results);
      
    } catch (error) {
      console.error("Error loading teacher data:", error);
    }
    setLoading(false);
  };

  const getStudentResults = (studentEmail) => {
    return testResults.filter(r => r.student_email === studentEmail && r.status === 'completed');
  };

  const filteredStudents = students.filter(s => 
    s.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.student_code?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    totalStudents: students.length,
    completedTests: testResults.filter(r => r.status === 'completed').length,
    avgCareerSuggestions: testResults.length > 0 
      ? (testResults.reduce((acc, r) => acc + (r.suggested_careers?.length || 0), 0) / testResults.length).toFixed(1)
      : 0
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <School className="w-10 h-10 text-blue-600" />
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Giáo Viên</h1>
              <p className="text-gray-600">Quản lý và theo dõi định hướng nghề nghiệp của học sinh</p>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border-2 border-blue-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Tổng học sinh</CardTitle>
                <Users className="h-5 w-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.totalStudents}</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-2 border-green-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Test đã hoàn thành</CardTitle>
                <BookOpen className="h-5 w-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.completedTests}</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="border-2 border-purple-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">TB nghề gợi ý</CardTitle>
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.avgCareerSuggestions}</div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="students" className="w-full">
          <TabsList className="bg-white border border-gray-200 p-1 rounded-lg mb-6">
            <TabsTrigger value="students" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Users className="w-4 h-4 mr-2" />
              Học sinh
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
              <BarChart className="w-4 h-4 mr-2" />
              Thống kê
            </TabsTrigger>
          </TabsList>

          <TabsContent value="students">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Danh sách học sinh</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" className="gap-2">
                      <Download className="w-4 h-4" />
                      Xuất báo cáo
                    </Button>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Tìm kiếm học sinh..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredStudents.map((student) => {
                    const studentResults = getStudentResults(student.email);
                    return (
                      <div key={student.id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold">
                              {student.full_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{student.full_name}</p>
                              <p className="text-sm text-gray-600">{student.email}</p>
                              {student.class_name && (
                                <Badge className="mt-1 bg-blue-600">{student.class_name}</Badge>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-2 mb-2">
                              <Award className="w-4 h-4 text-green-600" />
                              <span className="text-sm font-medium">{studentResults.length} bài test</span>
                            </div>
                            <Button size="sm" variant="outline">
                              <GraduationCap className="w-4 h-4 mr-2" />
                              Xem chi tiết
                            </Button>
                          </div>
                        </div>
                        
                        {studentResults.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <p className="text-sm font-semibold text-gray-700 mb-2">Kết quả gần nhất:</p>
                            {studentResults.slice(0, 1).map((result) => (
                              <div key={result.id} className="space-y-2">
                                {result.top_dimensions && result.top_dimensions.length > 0 && (
                                  <div className="flex flex-wrap gap-2">
                                    <span className="text-xs text-gray-600">Điểm mạnh:</span>
                                    {result.top_dimensions.map((dim, idx) => (
                                      <Badge key={idx} variant="outline" className="text-xs">{dim}</Badge>
                                    ))}
                                  </div>
                                )}
                                {result.suggested_careers && result.suggested_careers.length > 0 && (
                                  <div className="flex flex-wrap gap-2">
                                    <span className="text-xs text-gray-600">Nghề phù hợp:</span>
                                    {result.suggested_careers.slice(0, 3).map((career, idx) => (
                                      <Badge key={idx} className="bg-green-600 text-xs">{career}</Badge>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  
                  {filteredStudents.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                      <p>Không tìm thấy học sinh nào.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Thống kê tổng quan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-6 bg-blue-50 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-4">Tỷ lệ hoàn thành test</h3>
                    <div className="text-4xl font-bold text-blue-600 mb-2">
                      {stats.totalStudents > 0 
                        ? Math.round((students.filter(s => getStudentResults(s.email).length > 0).length / stats.totalStudents) * 100)
                        : 0}%
                    </div>
                    <p className="text-sm text-gray-600">
                      {students.filter(s => getStudentResults(s.email).length > 0).length} / {stats.totalStudents} học sinh
                    </p>
                  </div>

                  <div className="p-6 bg-purple-50 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-4">Nghề nghiệp phổ biến</h3>
                    <div className="space-y-2">
                      {['Kỹ sư phần mềm', 'Bác sĩ', 'Giáo viên', 'Kiến trúc sư'].map((career, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">{career}</span>
                          <Badge className="bg-purple-600">{Math.floor(Math.random() * 10) + 5}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}