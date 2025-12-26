
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate, Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Award, 
  BookOpen,
  Briefcase,
  Target,
  Star,
  CheckCircle,
  ArrowLeft,
  Download,
  Share2,
  Search,
  Brain // Added Brain icon
} from "lucide-react";
import { motion } from "framer-motion";
import { BarChart as RechartsBar, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";

export default function ViewResult() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [result, setResult] = useState(null);
  const [test, setTest] = useState(null);
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResult();
  }, []);

  const loadResult = async () => {
    setLoading(true);
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      const urlParams = new URLSearchParams(window.location.search);
      const resultId = urlParams.get('id');
      
      if (!resultId) {
        navigate(createPageUrl("StudentPortal"));
        return;
      }
      
      // Load result
      const results = await base44.entities.TestResult.list();
      const currentResult = results.find(r => r.id === resultId);
      
      if (!currentResult) {
        alert("Không tìm thấy kết quả");
        navigate(createPageUrl("StudentPortal"));
        return;
      }
      
      // Check permission
      if (currentResult.student_email !== currentUser.email && 
          !['teacher', 'counselor', 'principal', 'super_admin'].includes(currentUser.user_role)) {
        alert("Bạn không có quyền xem kết quả này");
        navigate(createPageUrl("Home"));
        return;
      }
      
      setResult(currentResult);
      
      // Load test info
      const tests = await base44.entities.CareerTest.list();
      const testInfo = tests.find(t => t.id === currentResult.test_id);
      setTest(testInfo);
      
      // Load careers
      const careersData = await base44.entities.Career.list();
      setCareers(careersData);
      
    } catch (error) {
      console.error("Error loading result:", error);
      navigate(createPageUrl("Home"));
    }
    setLoading(false);
  };

  const handleExploreSubjects = () => {
    navigate(createPageUrl("SubjectCombinations"));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải kết quả...</p>
        </div>
      </div>
    );
  }

  if (!result || !test) return null;

  // Prepare chart data
  const radarData = Object.entries(result.dimensions_scores || {}).map(([dimension, score]) => ({
    dimension,
    score
  }));

  const barData = Object.entries(result.dimensions_scores || {})
    .sort(([, a], [, b]) => b - a)
    .map(([dimension, score]) => ({
      name: dimension,
      score
    }));

  const getCareerDetails = (careerName) => {
    return careers.find(c => c.career_name === careerName);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link to={createPageUrl("StudentPortal")}>
            <Button variant="outline" className="mb-4 gap-2">
              <ArrowLeft className="w-4 h-4" />
              Quay lại
            </Button>
          </Link>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Kết quả trắc nghiệm</h1>
              <p className="text-gray-600">{test.test_name}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2">
                <Share2 className="w-4 h-4" />
                Chia sẻ
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" />
                Tải về
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Congratulations Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="mb-8 bg-gradient-to-br from-green-600 to-emerald-600 text-white border-0 shadow-xl">
            <CardContent className="p-8 text-center">
              <Award className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-2">Chúc mừng! Bạn đã hoàn thành bài test</h2>
              <p className="text-green-100">Thời gian hoàn thành: {Math.floor(result.completion_time_seconds / 60)} phút {result.completion_time_seconds % 60} giây</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Personality Analysis - NEW */}
        {result.ai_personality_analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card className="mb-8 border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Brain className="w-8 h-8 text-purple-600" />
                  <div>
                    <CardTitle className="text-2xl">Phân tích tính cách AI</CardTitle>
                    <p className="text-gray-600 text-sm mt-1">Phân tích chuyên sâu từ trí tuệ nhân tạo</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {result.ai_personality_analysis}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Top Dimensions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Star className="w-8 h-8 text-yellow-600" />
                <div>
                  <CardTitle className="text-2xl">Điểm mạnh nổi bật của bạn</CardTitle>
                  <p className="text-gray-600 text-sm mt-1">Top 3 đặc điểm tính cách nghề nghiệp</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                {result.top_dimensions?.map((dim, idx) => (
                  <Badge key={idx} className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 text-lg">
                    #{idx + 1} {dim}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Strengths & Areas to Improve - NEW */}
        {(result.ai_strengths?.length > 0 || result.ai_areas_to_improve?.length > 0) && (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {result.ai_strengths?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 }}
              >
                <Card className="border-2 border-green-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-800">
                      <CheckCircle className="w-6 h-6" />
                      Điểm mạnh của bạn
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.ai_strengths.map((strength, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-green-600 font-bold mt-1">✓</span>
                          <span className="text-gray-700">{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {result.ai_areas_to_improve?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 }}
              >
                <Card className="border-2 border-orange-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-orange-800">
                      <Target className="w-6 h-6" />
                      Điểm cần phát triển
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.ai_areas_to_improve.map((area, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-orange-600 font-bold mt-1">→</span>
                          <span className="text-gray-700">{area}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        )}

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Biểu đồ radar</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="dimension" />
                    <PolarRadiusAxis />
                    <Radar name="Điểm số" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Điểm số chi tiết</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsBar data={barData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="score" fill="#3b82f6" />
                  </RechartsBar>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Career Suggestions - Enhanced */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Briefcase className="w-8 h-8 text-green-600" />
                <div>
                  <CardTitle className="text-2xl">Nghề nghiệp phù hợp</CardTitle>
                  <p className="text-gray-600 text-sm mt-1">
                    {result.ai_personality_analysis ? 
                      "Dựa trên phân tích AI và kết quả test của bạn" : 
                      "Dựa trên kết quả phân tích của bạn"}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {result.suggested_careers?.map((careerName, idx) => {
                  const career = getCareerDetails(careerName);
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.6 + idx * 0.1 }}
                      whileHover={{ scale: 1.02, y: -4 }}
                      className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200 hover:border-green-400 hover:shadow-xl transition-all cursor-pointer"
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                          {idx + 1}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-900">{careerName}</h3>
                          {career && (
                            <p className="text-sm text-gray-600 mt-1">{career.description}</p>
                          )}
                        </div>
                      </div>
                      {career && (
                        <div className="space-y-2 text-sm">
                          {career.average_salary && (
                            <p className="text-gray-700 flex items-center gap-2">
                              <span className="text-green-600">💰</span>
                              Lương TB: {career.average_salary}
                            </p>
                          )}
                          {career.job_outlook && (
                            <p className="text-gray-700 flex items-center gap-2">
                              <span className="text-blue-600">📈</span>
                              Triển vọng: {career.job_outlook}
                            </p>
                          )}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Subject Combinations - Enhanced */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BookOpen className="w-8 h-8 text-orange-600" />
                  <div>
                    <CardTitle className="text-2xl">Tổ hợp môn gợi ý</CardTitle>
                    <p className="text-gray-600 text-sm mt-1">Các tổ hợp môn phù hợp với bạn để xét tuyển đại học</p>
                  </div>
                </div>
                <Button 
                  onClick={handleExploreSubjects}
                  variant="outline"
                  className="gap-2"
                >
                  <Search className="w-4 h-4" />
                  Khám phá thêm
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                {result.suggested_subject_combinations?.map((combo, idx) => (
                  <div key={idx} className="p-4 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl border-2 border-orange-200">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-sm">
                        {idx + 1}
                      </div>
                      <Badge className="bg-orange-600">
                        {combo.split(' ')[0]}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700 font-medium">
                      {combo}
                    </p>
                  </div>
                ))}
              </div>
              
              <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-r-lg">
                <p className="text-sm text-blue-900">
                  💡 <strong>Gợi ý:</strong> Các tổ hợp trên được chọn dựa trên điểm mạnh của bạn. 
                  Hãy tham khảo thêm các tổ hợp khác và ngành học liên quan để đưa ra quyết định tốt nhất!
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Development Advice - NEW */}
        {result.ai_development_advice && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
          >
            <Card className="mb-8 border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-6 h-6 text-blue-600" />
                  Lời khuyên phát triển
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {result.ai_development_advice}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Next Steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-6 h-6 text-purple-600" />
                Bước tiếp theo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <Link to={createPageUrl("SubjectCombinations")}>
                  <Button className="w-full h-20 bg-orange-600 hover:bg-orange-700 justify-start gap-4">
                    <BookOpen className="w-6 h-6" />
                    <div className="text-left">
                      <div className="font-bold">Khám phá tổ hợp môn</div>
                      <div className="text-xs opacity-90">Tìm hiểu chi tiết các tổ hợp</div>
                    </div>
                  </Button>
                </Link>
                
                <Link to={createPageUrl("AIAdvisor")}>
                  <Button className="w-full h-20 bg-purple-600 hover:bg-purple-700 justify-start gap-4">
                    <Award className="w-6 h-6" />
                    <div className="text-left">
                      <div className="font-bold">Tư vấn với AI</div>
                      <div className="text-xs opacity-90">Hỏi chi tiết về kết quả</div>
                    </div>
                  </Button>
                </Link>
                
                <Link to={createPageUrl("StudentPortal")}>
                  <Button className="w-full h-20 bg-blue-600 hover:bg-blue-700 justify-start gap-4">
                    <BookOpen className="w-6 h-6" />
                    <div className="text-left">
                      <div className="font-bold">Làm test khác</div>
                      <div className="text-xs opacity-90">Khám phá thêm năng lực</div>
                    </div>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
