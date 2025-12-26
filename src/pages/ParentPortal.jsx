import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Award, 
  TrendingUp, 
  BookOpen,
  Brain,
  AlertCircle,
  CheckCircle,
  Heart,
  Target,
  Star
} from "lucide-react";
import { motion } from "framer-motion";

export default function ParentPortal() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [childResults, setChildResults] = useState([]);
  const [tests, setTests] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const currentUser = await base44.auth.me();
      
      if (currentUser.user_role !== 'parent') {
        navigate(createPageUrl("Home"));
        return;
      }
      
      setUser(currentUser);

      if (!currentUser.child_student_code) {
        setLoading(false);
        return;
      }
      
      // Load child's test results
      const resultsData = await base44.entities.TestResult.filter({ 
        student_code: currentUser.child_student_code 
      });
      setChildResults(resultsData);
      
      // Load all tests
      const testsData = await base44.entities.CareerTest.list();
      setTests(testsData);
      
    } catch (error) {
      console.error("Error loading parent data:", error);
    }
    setLoading(false);
  };

  const getTestName = (testId) => {
    const test = tests.find(t => t.id === testId);
    return test ? test.test_name : "Test";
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

  if (!user?.child_student_code) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <Alert className="border-orange-500 bg-orange-50">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              Vui lòng cập nhật mã học sinh của con bạn trong hồ sơ để xem kết quả.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const completedResults = childResults.filter(r => r.status === 'completed');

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
            <Heart className="w-10 h-10 text-pink-600" />
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Phụ Huynh</h1>
              <p className="text-gray-600">Theo dõi hành trình định hướng nghề nghiệp của con</p>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border-2 border-blue-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Bài test đã làm</CardTitle>
                <CheckCircle className="h-5 w-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{completedResults.length}</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-2 border-purple-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Nghề nghiệp gợi ý</CardTitle>
                <Award className="h-5 w-5 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {completedResults.reduce((acc, r) => acc + (r.suggested_careers?.length || 0), 0)}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="border-2 border-orange-200 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Điểm mạnh</CardTitle>
                <TrendingUp className="h-5 w-5 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {completedResults.reduce((acc, r) => acc + (r.top_dimensions?.length || 0), 0)}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Test Results */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Kết quả trắc nghiệm</CardTitle>
                  <p className="text-gray-600 mt-1">Xem chi tiết kết quả và gợi ý nghề nghiệp</p>
                </div>
                <Brain className="w-12 h-12 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              {completedResults.length > 0 ? (
                <div className="space-y-4">
                  {completedResults.map((result) => (
                    <div key={result.id} className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border-2 border-purple-200">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{getTestName(result.test_id)}</h3>
                          <Badge className="mt-2 bg-green-600">Đã hoàn thành</Badge>
                        </div>
                        <Award className="w-8 h-8 text-purple-600" />
                      </div>

                      {result.top_dimensions && result.top_dimensions.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                            <Star className="w-5 h-5 text-yellow-600" />
                            Điểm mạnh nổi bật:
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {result.top_dimensions.map((dim, idx) => (
                              <Badge key={idx} className="bg-blue-600">{dim}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {result.suggested_careers && result.suggested_careers.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                            <Target className="w-5 h-5 text-green-600" />
                            Nghề nghiệp phù hợp:
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {result.suggested_careers.map((career, idx) => (
                              <Badge key={idx} className="bg-green-600">{career}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {result.suggested_subject_combinations && result.suggested_subject_combinations.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-orange-600" />
                            Tổ hợp môn gợi ý:
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {result.suggested_subject_combinations.map((combo, idx) => (
                              <Badge key={idx} className="bg-orange-600">{combo}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {result.counselor_notes && (
                        <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="text-sm text-gray-700">
                            <span className="font-semibold">Ghi chú từ tư vấn viên:</span> {result.counselor_notes}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p>Con bạn chưa hoàn thành bài test nào.</p>
                  <p className="text-sm mt-2">Hãy khuyến khích con làm các bài trắc nghiệm để có gợi ý định hướng tốt nhất!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Parent Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <Card className="border-2 border-pink-200 bg-gradient-to-br from-pink-50 to-purple-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-pink-800">
                <Heart className="w-6 h-6" />
                Lời khuyên cho phụ huynh
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Hãy lắng nghe sở thích và mong muốn của con</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Khuyến khích con khám phá nhiều lĩnh vực khác nhau</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Hỗ trợ con phát triển điểm mạnh và cải thiện điểm yếu</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Trao đổi với giáo viên và tư vấn viên để hiểu rõ hơn về con</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}