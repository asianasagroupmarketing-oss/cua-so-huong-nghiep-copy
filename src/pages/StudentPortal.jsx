
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate, Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Brain, 
  BookOpen, 
  Award, 
  TrendingUp,
  Clock,
  CheckCircle,
  Play,
  Eye,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";

export default function StudentPortal() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tests, setTests] = useState([]);
  const [testResults, setTestResults] = useState([]);
  const [stats, setStats] = useState({
    testsCompleted: 0,
    totalTests: 0,
    completionRate: 0
  });

  useEffect(() => {
    // CRITICAL: Clear old localStorage on mount to prevent stale data
    try {
      console.log("🧹 Clearing localStorage cache");
      localStorage.removeItem('currentTest');
      localStorage.removeItem('currentTestId');
      localStorage.removeItem('testAnswers');
    } catch (e) {
      console.log("Could not clear localStorage:", e);
    }
    
    checkUserAndLoadData();
  }, []);

  const checkUserAndLoadData = async () => {
    setLoading(true);
    try {
      const currentUser = await base44.auth.me();
      
      // Auto-assign student role if user has no role
      if (!currentUser.user_role || currentUser.user_role === '') {
        console.log("Auto-assigning student role to user");
        await base44.auth.updateMe({ 
          user_role: 'student',
          account_status: 'active' 
        });
        currentUser.user_role = 'student';
        currentUser.account_status = 'active';
      }
      
      // Allow access for students only
      if (currentUser.user_role !== 'student') {
        const roleLabels = {
          parent: "phụ huynh",
          teacher: "giáo viên",
          counselor: "tư vấn viên",
          principal: "hiệu trưởng",
          admin: "quản trị viên"
        };
        const roleLabel = roleLabels[currentUser.user_role] || currentUser.user_role;
        alert(`Trang này dành cho học sinh. Bạn đang đăng nhập với vai trò ${roleLabel}.`);
        navigate(createPageUrl("Home"));
        return;
      }
      
      setUser(currentUser);
      
      // ===== CRITICAL: Load tests from API =====
      console.log("📚 Loading tests from API...");
      const rawTestsData = await base44.entities.CareerTest.list();
      console.log("Raw API response:", rawTestsData.length, "tests");
      console.log("First raw test:", JSON.stringify(rawTestsData[0], null, 2));
      
      if (rawTestsData.length === 0) {
        console.warn("⚠️ No tests found in database!");
        setTests([]);
        setLoading(false);
        return;
      }
      
      // CRITICAL: Process and flatten test data
      const processedTests = rawTestsData
        .map((rawTest, index) => {
          console.log(`\n🔍 Processing test ${index}:`, {
            hasId: !!rawTest.id,
            hasData: !!rawTest.data,
            topLevelKeys: Object.keys(rawTest),
            dataKeys: rawTest.data ? Object.keys(rawTest.data) : null,
            id: rawTest.id
          });
          
          // Extract ID first - MUST exist
          const testId = rawTest.id;
          if (!testId) {
            console.error(`❌ Test ${index} MISSING ID!`);
            return null;
          }
          
          // Check if data is nested
          const isNested = rawTest.data && typeof rawTest.data === 'object';
          
          let flatTest;
          if (isNested) {
            // Flatten nested structure - CRITICAL FIX
            flatTest = {
              id: testId, // ID from top level
              created_date: rawTest.created_date,
              updated_date: rawTest.updated_date,
              // Spread ALL nested properties explicitly, then rest of raw.data
              test_name: rawTest.data.test_name,
              test_type: rawTest.data.test_type,
              description: rawTest.data.description,
              duration_minutes: rawTest.data.duration_minutes,
              total_questions: rawTest.data.total_questions,
              target_grades: rawTest.data.target_grades,
              questions: rawTest.data.questions, // Explicitly copy questions
              is_active: rawTest.data.is_active,
              created_by: rawTest.data.created_by,
              // Spread any other properties that might exist
              ...rawTest.data
            };
            
            console.log(`✅ Flattened test ${index}:`, {
              id: flatTest.id,
              test_name: flatTest.test_name,
              test_type: flatTest.test_type,
              has_questions: !!flatTest.questions,
              questions_is_array: Array.isArray(flatTest.questions),
              questions_count: flatTest.questions?.length || 0,
              is_active: flatTest.is_active,
              all_keys: Object.keys(flatTest)
            });
          } else {
            // Already flat
            flatTest = { ...rawTest, id: testId };
            console.log(`✅ Test ${index} already flat:`, {
              id: flatTest.id,
              keys: Object.keys(flatTest)
            });
          }
          
          // CRITICAL: Double-check ID wasn't overwritten
          if (!flatTest.id || flatTest.id !== testId) {
            console.error(`❌ ID MISMATCH! Expected: ${testId}, Got: ${flatTest.id}`);
            flatTest.id = testId; // Force correct ID
          }
          
          return flatTest;
        })
        .filter(test => test !== null); // Remove null tests
      
      console.log("\n📋 ALL Processed tests:", processedTests.length);
      processedTests.forEach((t, i) => {
        console.log(`  ${i}. ID: ${t.id} | Name: ${t.test_name} | Has Questions: ${!!t.questions} | Questions: ${t.questions?.length || 0}`);
      });
      
      // Validate and filter - RELAXED VALIDATION
      const validTests = processedTests.filter(test => {
        // CRITICAL: Detailed per-field validation
        const hasId = !!test.id;
        const hasName = !!test.test_name && test.test_name.trim() !== '';
        const hasType = !!test.test_type;
        const hasQuestions = test.questions && Array.isArray(test.questions) && test.questions.length > 0;
        const isActive = test.is_active !== false;
        
        // RELAXED: Allow tests without questions (admin will add later)
        const isValid = hasId && hasName && hasType && isActive;
        
        console.log(`\n🔍 Test "${test.test_name}" (${test.id}) validation:`, {
          hasId: hasId ? '✅' : '❌',
          hasName: hasName ? '✅' : '❌',
          hasType: hasType ? '✅' : '❌',
          hasQuestions: hasQuestions ? '✅' : `⚠️ (${test.questions?.length || 0} questions)`,
          isActive: isActive ? '✅' : '❌',
          isValid: isValid ? '✅ PASS' : '❌ FAIL'
        });
        
        if (!isValid) {
          console.warn(`❌ Test "${test.test_name}" filtered out:`, {
            reason: !hasId ? 'Missing ID' : !hasName ? 'Missing name' : !hasType ? 'Missing type' : 'Inactive',
            test_id: test.id,
            test_name: test.test_name
          });
        }
        
        return isValid;
      });
      
      console.log(`\n✅ FINAL valid tests: ${validTests.length}/${processedTests.length}`);
      validTests.forEach((test, idx) => {
        console.log(`  ${idx + 1}. ${test.test_name} | ID: ${test.id} | Questions: ${test.questions?.length || 0}`);
      });
      console.log("Valid test IDs:", validTests.map(t => t.id));
      
      if (validTests.length === 0) {
        console.error("❌ No valid tests after filtering!");
        console.error("This likely means tests are missing test_name, test_type, or have invalid data structure");
      }
      
      setTests(validTests);
      
      // Load test results
      const results = await base44.entities.TestResult.filter({
        student_email: currentUser.email,
        status: 'completed'
      });
      
      // Flatten results if needed
      const flatResults = results.map(r => {
        if (r.data && typeof r.data === 'object') {
          return { id: r.id, ...r.data, created_date: r.created_date };
        }
        return r;
      });
      
      setTestResults(flatResults);
      
      // Calculate stats
      const completedCount = new Set(flatResults.map(r => r.test_id)).size;
      setStats({
        testsCompleted: completedCount,
        totalTests: validTests.length,
        completionRate: validTests.length > 0 ? Math.round((completedCount / validTests.length) * 100) : 0
      });
      
    } catch (error) {
      console.error("❌ Error loading data:", error);
      alert("Lỗi khi tải dữ liệu. Vui lòng tải lại trang.");
    }
    setLoading(false);
  };

  const handleStartTest = (test) => {
    console.log("\n🚀 handleStartTest called");
    console.log("📝 Test object:", JSON.stringify(test, null, 2));
    
    // CRITICAL: Validate test object
    if (!test) {
      console.error("❌ Test is null/undefined!");
      alert("Lỗi: Không thể tải bài test. Vui lòng tải lại trang.");
      window.location.reload();
      return;
    }
    
    // CRITICAL: Validate ID
    if (!test.id) {
      console.error("❌ Test missing ID!");
      console.error("Test object:", test);
      alert("Lỗi: Bài test không có ID hợp lệ. Vui lòng liên hệ quản trị viên.");
      return;
    }
    
    // Validate test exists in current tests state
    const testExists = tests.some(t => t.id === test.id);
    if (!testExists) {
      console.error("❌ Test not found in state!");
      console.error("Looking for:", test.id);
      console.error("Available IDs:", tests.map(t => t.id));
      alert("Lỗi: Bài test không tồn tại. Vui lòng tải lại trang.");
      window.location.reload();
      return;
    }
    
    // CRITICAL: Check questions - redirect to admin if no questions
    if (!test.questions || !Array.isArray(test.questions) || test.questions.length === 0) {
      console.error("⚠️ Test has no questions!");
      alert(`Bài test "${test.test_name}" chưa có câu hỏi.\n\nVui lòng liên hệ quản trị viên để thêm câu hỏi cho bài test này.`);
      return;
    }
    
    console.log("✅ All validations passed");
    console.log("🎯 Navigating with ID:", test.id, typeof test.id);
    
    // Navigate with clean ID
    const url = `TakeTest?id=${encodeURIComponent(test.id)}`;
    console.log("🔗 Navigation URL:", url);
    
    navigate(createPageUrl(url));
  };

  const hasCompletedTest = (testId) => {
    return testResults.some(r => r.test_id === testId);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <Brain className="w-10 h-10 text-purple-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Chào {user?.full_name}!</h1>
              <p className="text-gray-600">Khám phá bản thân qua trắc nghiệm nghề nghiệp</p>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-2 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <BookOpen className="w-8 h-8 text-blue-600" />
                <Badge className="bg-blue-600">{stats.testsCompleted}/{stats.totalTests}</Badge>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Bài test hoàn thành</h3>
              <Progress value={stats.completionRate} className="mt-2" />
            </CardContent>
          </Card>

          <Card className="border-2 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Award className="w-8 h-8 text-green-600" />
                <Badge className="bg-green-600">{testResults.length}</Badge>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Kết quả đã lưu</h3>
            </CardContent>
          </Card>

          <Card className="border-2 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-8 h-8 text-purple-600" />
                <Badge className="bg-purple-600">{stats.completionRate}%</Badge>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Tiến độ hoàn thành</h3>
            </CardContent>
          </Card>
        </div>

        {/* Available Tests */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-purple-600" />
              Bài test có sẵn ({tests.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tests.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p>Chưa có bài test nào. Vui lòng quay lại sau!</p>
                <p className="text-sm mt-2">Hoặc liên hệ quản trị viên để thêm bài test.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {tests.map((test) => (
                  <motion.div
                    key={test.id}
                    whileHover={{ scale: 1.02 }}
                    className="border-2 border-gray-200 rounded-lg p-6 hover:border-purple-300 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{test.test_name}</h3>
                        <Badge className="bg-purple-600">{test.test_type}</Badge>
                        {(!test.questions || test.questions.length === 0) && (
                          <Badge className="bg-yellow-600 ml-2">Chưa có câu hỏi</Badge>
                        )}
                      </div>
                      {hasCompletedTest(test.id) && (
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      )}
                    </div>
                    
                    <p className="text-gray-600 mb-4 line-clamp-2">{test.description}</p>
                    
                    <div className="flex gap-4 text-sm text-gray-500 mb-4">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {test.duration_minutes} phút
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-4 h-4" />
                        {test.questions?.length || 0} câu
                      </span>
                    </div>
                    
                    <Button 
                      onClick={() => handleStartTest(test)}
                      disabled={!test.id || !test.questions || test.questions.length === 0}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      {!test.questions || test.questions.length === 0 
                        ? 'Chưa có câu hỏi' 
                        : hasCompletedTest(test.id) ? 'Làm lại' : 'Bắt đầu'}
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Results */}
        {testResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-6 h-6 text-green-600" />
                Kết quả gần đây
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {testResults.slice(0, 5).map((result) => (
                  <div key={result.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-gray-900">{result.test_type}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(result.created_date).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                    <Link to={createPageUrl(`ViewResult?id=${result.id}`)}>
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4 mr-2" />
                        Xem kết quả
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
