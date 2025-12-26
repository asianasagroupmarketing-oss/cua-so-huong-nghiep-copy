
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { 
  Clock, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  Send,
  Brain,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";

export default function TakeTest() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [test, setTest] = useState(null);
  const [testId, setTestId] = useState(null); // Store testId separately
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [startTime, setStartTime] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadTest();
  }, []);

  // Save test to localStorage for persistence
  useEffect(() => {
    if (test && test.id) {
      try {
        localStorage.setItem('currentTest', JSON.stringify(test));
        localStorage.setItem('currentTestId', test.id);
      } catch (e) {
        console.error("Error saving test to localStorage:", e);
      }
    }
  }, [test]);

  // Save answers to localStorage
  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      try {
        localStorage.setItem('testAnswers', JSON.stringify(answers));
      } catch (e) {
        console.error("Error saving answers to localStorage:", e);
      }
    }
  }, [answers]);

  const loadTest = async () => {
    console.log("=== TakeTest: loadTest started ===");
    setLoading(true);
    
    try {
      const currentUser = await base44.auth.me();
      console.log("Current user:", currentUser.email, currentUser.user_role);
      
      if (currentUser.user_role !== 'student') {
        alert("Trang này chỉ dành cho học sinh");
        navigate(createPageUrl("Home"));
        return;
      }
      
      setUser(currentUser);
      
      // Get test ID from URL
      const urlParams = new URLSearchParams(window.location.search);
      const testIdFromUrl = urlParams.get('id');
      
      console.log("=== URL Parameters ===");
      console.log("Full URL:", window.location.href);
      console.log("Search params:", window.location.search);
      console.log("Test ID from URL:", testIdFromUrl);
      console.log("Test ID type:", typeof testIdFromUrl);
      
      if (!testIdFromUrl) {
        console.error("❌ No test ID in URL");
        alert("Không tìm thấy ID bài test trong URL. Vui lòng quay lại và chọn bài test.");
        navigate(createPageUrl("StudentPortal"));
        return;
      }
      
      setTestId(testIdFromUrl);
      
      // Try localStorage first
      let currentTest = null;
      try {
        const cachedTest = localStorage.getItem('currentTest');
        const cachedTestId = localStorage.getItem('currentTestId');
        console.log("LocalStorage cache:", { cachedTestId, hasCachedTest: !!cachedTest });
        
        if (cachedTest && cachedTestId === testIdFromUrl) {
          currentTest = JSON.parse(cachedTest);
          console.log("✅ Loaded test from localStorage:", {
            id: currentTest.id,
            test_name: currentTest.test_name
          });
        }
      } catch (e) {
        console.log("Could not load from localStorage:", e.message);
      }
      
      // If not cached or different test, load from API
      if (!currentTest || currentTest.id !== testIdFromUrl) {
        console.log("=== Loading test from API ===");
        const allTests = await base44.entities.CareerTest.list();
        console.log("Total tests from API:", allTests.length);
        console.log("First test structure:", allTests[0]);
        
        // Process tests - handle both nested and flat
        const processedTests = allTests.map((t, index) => {
          const isNested = t.data && typeof t.data === 'object';
          console.log(`Processing test ${index}:`, {
            id: t.id,
            isNested,
            hasQuestions: isNested ? !!t.data.questions : !!t.questions
          });
          
          if (isNested) {
            return {
              id: t.id,
              created_date: t.created_date,
              updated_date: t.updated_date,
              ...t.data
            };
          }
          return t;
        });
        
        console.log("=== Processed tests ===");
        console.log("Processed tests count:", processedTests.length);
        console.log("All test IDs:", processedTests.map(t => ({ id: t.id, name: t.test_name })));
        
        // Find the test by ID - try exact match first
        console.log("=== Searching for test ===");
        console.log("Looking for ID:", testIdFromUrl);
        
        currentTest = processedTests.find(t => {
          const match = t.id === testIdFromUrl;
          console.log(`Comparing: ${t.id} === ${testIdFromUrl} = ${match}`);
          return match;
        });
        
        if (!currentTest) {
          console.error("❌ Test not found with exact ID match");
          console.error("Searched ID:", testIdFromUrl);
          console.error("Available IDs:", processedTests.map(t => t.id));
          
          // Try to find by loose comparison (in case of type mismatch)
          console.log("Trying loose comparison...");
          currentTest = processedTests.find(t => {
            const looseMatch = t.id == testIdFromUrl; // Loose equality
            if (looseMatch) {
              console.log(`Found with loose match: ${t.id} == ${testIdFromUrl}`);
            }
            return looseMatch;
          });
        }
        
        if (!currentTest) {
          console.error("❌ Test still not found with loose comparison");
          alert(`Không tìm thấy bài test với ID này trong hệ thống.\n\nID tìm kiếm: ${testIdFromUrl}\n\nCác ID có sẵn: ${processedTests.map(t => t.id).join(', ')}\n\nVui lòng quay lại trang chủ.`);
          navigate(createPageUrl("StudentPortal"));
          return;
        }
        
        console.log("✅ Found test:", {
          id: currentTest.id,
          test_name: currentTest.test_name,
          questions_count: currentTest.questions?.length
        });
      }
      
      // Validate test has questions
      if (!currentTest.questions || !Array.isArray(currentTest.questions) || currentTest.questions.length === 0) {
        console.error("❌ Test has no questions");
        console.error("Questions:", currentTest.questions);
        alert("Bài test này chưa có câu hỏi. Vui lòng chọn bài test khác!");
        navigate(createPageUrl("StudentPortal"));
        return;
      }
      
      // Check if already completed
      const existingResults = await base44.entities.TestResult.filter({
        student_email: currentUser.email,
        test_id: testIdFromUrl,
        status: 'completed'
      });
      
      if (existingResults.length > 0) {
        const confirm = window.confirm("Bạn đã làm bài test này rồi. Bạn có muốn làm lại không?");
        if (!confirm) {
          navigate(createPageUrl("StudentPortal"));
          return;
        }
      }
      
      console.log("✅ Test loaded successfully:", {
        id: currentTest.id,
        test_name: currentTest.test_name,
        test_type: currentTest.test_type,
        questions_count: currentTest.questions.length,
        first_question: currentTest.questions[0]?.question_text
      });
      
      setTest(currentTest);
      setStartTime(Date.now());
      
      // Try to restore saved answers
      try {
        const savedAnswers = localStorage.getItem('testAnswers');
        if (savedAnswers) {
          const parsedAnswers = JSON.parse(savedAnswers);
          if (Object.keys(parsedAnswers).length > 0) {
            const shouldRestore = window.confirm("Bạn có muốn tiếp tục bài test đã lưu không?");
            if (shouldRestore) {
              setAnswers(parsedAnswers);
              console.log("Restored answers:", Object.keys(parsedAnswers).length);
            }
          }
        }
      } catch (e) {
        console.log("Could not restore answers:", e.message);
      }
      
    } catch (error) {
      console.error("❌ Error loading test:", error);
      console.error("Error stack:", error.stack);
      alert("Lỗi khi tải bài test: " + error.message);
      navigate(createPageUrl("Home"));
    }
    
    setLoading(false);
    console.log("=== TakeTest: loadTest completed ===");
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleNext = () => {
    if (currentQuestion < (test?.questions?.length || 0) - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateResults = () => {
    if (!test || !test.questions || !Array.isArray(test.questions)) {
      console.error("Test or questions not available:", test);
      return {
        answers: [],
        dimensions_scores: {},
        top_dimensions: []
      };
    }

    const dimensionsScores = {};
    const answersList = [];
    
    test.questions.forEach((question) => {
      if (!question.question_id) return;
      
      const selectedOption = answers[question.question_id];
      if (!selectedOption) return;
      
      const option = question.options?.find(opt => opt.option_text === selectedOption);
      if (!option) return;
      
      // Get dimension - fallback to test type if not specified
      let dimension = option.dimension;
      if (!dimension) {
        // For test types without explicit dimensions, use the test type itself
        dimension = test.test_type?.toUpperCase() || 'GENERAL';
      }
      
      const score = option.score || 1;
      dimensionsScores[dimension] = (dimensionsScores[dimension] || 0) + score;
      
      answersList.push({
        question_id: question.question_id,
        question_text: question.question_text,
        selected_option: selectedOption,
        dimension: dimension,
        score: score
      });
    });
    
    // Get top 3 dimensions sorted by score
    const topDimensions = Object.entries(dimensionsScores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([dim]) => dim);
    
    console.log("Calculated results:", { dimensionsScores, topDimensions, answersCount: answersList.length });
    
    return {
      answers: answersList,
      dimensions_scores: dimensionsScores,
      top_dimensions: topDimensions
    };
  };

  const getSuggestedCareers = async (topDimensions) => {
    try {
      const careers = await base44.entities.Career.list();
      // Filter careers that match top dimensions
      const matched = careers.filter(career => 
        career.holland_types?.some(type => topDimensions.includes(type))
      );
      return matched.slice(0, 5).map(c => c.career_name);
    } catch (error) {
      console.error("Error getting career suggestions:", error);
      return [];
    }
  };

  const getSuggestedSubjects = async (topDimensions) => {
    try {
      // Load subject combinations
      const combinations = await base44.entities.SubjectCombination.list();
      
      // Filter combinations based on Holland types
      const matchedCombinations = combinations.filter(comb => 
        comb.suitable_for_holland?.some(type => topDimensions.includes(type))
      );
      
      // Sort by popularity and take top 3
      const sortedCombinations = matchedCombinations
        .sort((a, b) => (b.popularity_score || 0) - (a.popularity_score || 0))
        .slice(0, 3);
      
      if (sortedCombinations.length > 0) {
        return sortedCombinations.map(c => `${c.combination_code} (${c.subjects.join(', ')})`);
      }
      
      // Fallback to hardcoded map if no data or no matches
      const subjectMap = {
        'R': ['A00 (Toán, Lý, Hóa)', 'A01 (Toán, Lý, Anh)'],
        'I': ['A00 (Toán, Lý, Hóa)', 'B00 (Toán, Hóa, Sinh)'],
        'A': ['V00 (Toán, Lý, Vẽ)', 'H00 (Văn, Vẽ 1, Vẽ 2)', 'N00 (Văn, Âm nhạc 1, Âm nhạc 2)'],
        'S': ['C00 (Văn, Sử, Địa)', 'D01 (Toán, Văn, Anh)', 'B00 (Toán, Hóa, Sinh)'],
        'E': ['D01 (Toán, Văn, Anh)', 'A01 (Toán, Lý, Anh)', 'C00 (Văn, Sử, Địa)'],
        'C': ['A00 (Toán, Lý, Hóa)', 'D01 (Toán, Văn, Anh)', 'C00 (Văn, Sử, Địa)']
      };
      
      const suggestions = new Set();
      topDimensions.forEach(dim => {
        if (subjectMap[dim]) {
          subjectMap[dim].forEach(sub => suggestions.add(sub));
        }
      });
      
      return Array.from(suggestions).slice(0, 3);
    } catch (error) {
      console.error("Error getting subject suggestions:", error);
      // Fallback to a generic set of subjects on error
      return ['A00 (Toán, Lý, Hóa)', 'B00 (Toán, Hóa, Sinh)', 'D01 (Toán, Văn, Anh)'];
    }
  };

  const getAIAnalysis = async (results, testType, userName) => {
    try {
      const { dimensions_scores, top_dimensions, answers: answersList } = results; // Corrected to use answersList
      
      // Prepare detailed context for AI
      const context = {
        test_type: testType,
        student_name: userName,
        dimensions_scores,
        top_dimensions,
        total_questions: answersList.length,
        detailed_answers: answersList.map(a => ({
          question: a.question_text,
          answer: a.selected_option,
          dimension: a.dimension,
          score: a.score
        }))
      };

      // Get comprehensive AI analysis
      const prompt = `Bạn là chuyên gia tư vấn hướng nghiệp với nhiều năm kinh nghiệm.

Phân tích kết quả trắc nghiệm ${testType.toUpperCase()} của học sinh:

Tên: ${userName}
Loại test: ${testType}
Điểm các chiều: ${JSON.stringify(dimensions_scores, null, 2)}
Top 3 chiều nổi bật: ${top_dimensions.join(', ')}

Chi tiết câu trả lời:
${answersList.map((a, i) => `${i+1}. ${a.question_text}
   Trả lời: ${a.selected_option}
   Chiều: ${a.dimension} (${a.score} điểm)`).join('\n\n')}

Hãy phân tích sâu và đưa ra:
1. Phân tích tính cách và năng lực chi tiết
2. Top 5 nghề nghiệp phù hợp NHẤT (tên nghề cụ thể bằng tiếng Việt)
3. Top 3 tổ hợp môn phù hợp (format: "Mã tổ hợp - Tên môn")
4. Lời khuyên phát triển bản thân
5. Những điểm mạnh cần phát huy
6. Những điểm cần cải thiện

Trả lời bằng tiếng Việt, cụ thể và thiết thực.`;

      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            personality_analysis: { type: "string" },
            top_careers: {
              type: "array",
              items: { type: "string" }
            },
            top_subject_combinations: {
              type: "array",
              items: { type: "string" }
            },
            development_advice: { type: "string" },
            strengths: {
              type: "array",
              items: { type: "string" }
            },
            areas_to_improve: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      return aiResponse;
    } catch (error) {
      console.error("Error getting AI analysis:", error);
      return null;
    }
  };

  const handleSubmit = async () => {
    console.log("=== SUBMIT DEBUG START ===");
    console.log("1. Test state:", test);
    console.log("2. TestId state:", testId);
    console.log("3. User:", user);
    console.log("4. Answers count:", Object.keys(answers).length);
    
    // Use test from state, or try to recover if null
    let submittingTest = test;
    let submittingTestId = testId;

    if (!submittingTest) {
      // Try to recover from localStorage
      console.log("7. Test is null, trying localStorage for recovery...");
      try {
        const cachedTest = localStorage.getItem('currentTest');
        const cachedTestId = localStorage.getItem('currentTestId');
        
        if (cachedTest && cachedTestId) {
          const recoveredTest = JSON.parse(cachedTest);
          if (recoveredTest.id === submittingTestId) { // Ensure it's the correct test
            console.log("8. Recovered test from localStorage:", recoveredTest);
            submittingTest = recoveredTest;
            setTest(recoveredTest); // Update state for potential re-render/retry
          } else {
            console.warn("Recovered test ID mismatch. Not using cached test.");
          }
        }
      } catch (e) {
        console.error("9. Failed to recover test from localStorage:", e);
      }
    }

    if (!submittingTest) {
      alert("Lỗi: Không tìm thấy thông tin bài test. Vui lòng tải lại trang hoặc thử lại sau!");
      return;
    }
    
    if (!submittingTestId) { // Ensure testId is also present
      submittingTestId = submittingTest.id;
      if (!submittingTestId) {
        console.error("10. Test ID is missing! Test object:", submittingTest);
        alert("Lỗi: Bài test không có ID. Vui lòng liên hệ quản trị viên!");
        return;
      }
      setTestId(submittingTestId); // Update state
    }

    const totalQuestions = submittingTest.questions?.length || 0;
    const answeredCount = Object.keys(answers).length;
    
    console.log("11. Total questions:", totalQuestions, "Answered:", answeredCount);
    
    if (answeredCount < totalQuestions) {
      alert(`Vui lòng trả lời tất cả ${totalQuestions} câu hỏi trước khi nộp bài! (Đã trả lời: ${answeredCount})`);
      return;
    }

    setSubmitting(true);
    try {
      const completionTime = Math.floor((Date.now() - startTime) / 1000);
      const results = calculateResults();
      
      console.log("12. Results calculated:", results);
      
      if (!results.top_dimensions || results.top_dimensions.length === 0) {
        alert("Lỗi khi tính toán kết quả. Không có dimensions nào được tính. Vui lòng thử lại!");
        console.error("13. Empty top_dimensions:", results);
        setSubmitting(false);
        return;
      }

      console.log("14. Getting AI analysis...");
      const aiAnalysis = await getAIAnalysis(results, submittingTest.test_type, user.full_name);
      console.log("15. AI Analysis:", aiAnalysis);
      
      let suggestedCareers = [];
      if (aiAnalysis && aiAnalysis.top_careers && aiAnalysis.top_careers.length > 0) {
        suggestedCareers = aiAnalysis.top_careers.slice(0, 5);
      } else {
        suggestedCareers = await getSuggestedCareers(results.top_dimensions);
      }
      
      let suggestedSubjects = [];
      if (aiAnalysis && aiAnalysis.top_subject_combinations && aiAnalysis.top_subject_combinations.length > 0) {
        suggestedSubjects = aiAnalysis.top_subject_combinations.slice(0, 3);
      } else {
        suggestedSubjects = await getSuggestedSubjects(results.top_dimensions);
      }
      
      console.log("16. Suggested careers:", suggestedCareers);
      console.log("17. Suggested subjects:", suggestedSubjects);
      
      const testResultData = {
        student_email: user.email,
        student_code: user.student_code || "",
        test_id: submittingTestId, // Use the validated testId
        test_type: submittingTest.test_type,
        answers: results.answers,
        dimensions_scores: results.dimensions_scores,
        top_dimensions: results.top_dimensions,
        completion_time_seconds: completionTime,
        status: 'completed',
        suggested_careers: suggestedCareers.length > 0 ? suggestedCareers : ["Chưa có gợi ý nghề nghiệp"],
        suggested_subject_combinations: suggestedSubjects.length > 0 ? suggestedSubjects : ["Chưa có gợi ý tổ hợp môn"],
        ai_personality_analysis: aiAnalysis?.personality_analysis || "",
        ai_development_advice: aiAnalysis?.development_advice || "",
        ai_strengths: aiAnalysis?.strengths || [],
        ai_areas_to_improve: aiAnalysis?.areas_to_improve || []
      };
      
      console.log("18. Creating test result with data:", testResultData);
      
      const testResult = await base44.entities.TestResult.create(testResultData);
      
      console.log("19. Test result created successfully:", testResult);
      
      // Clear localStorage after successful submit
      try {
        localStorage.removeItem('currentTest');
        localStorage.removeItem('currentTestId');
        localStorage.removeItem('testAnswers');
      } catch (e) {
        console.warn("Could not clear localStorage:", e);
      }
      
      console.log("=== SUBMIT DEBUG END - SUCCESS ===");
      
      // Navigate to result page
      navigate(createPageUrl(`ViewResult?id=${testResult.id}`));
      
    } catch (error) {
      console.error("20. Error submitting test:", error);
      console.error("21. Error stack:", error.stack);
      alert("Có lỗi khi nộp bài: " + (error.message || "Vui lòng thử lại"));
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải bài test...</p>
        </div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 mb-4">Không tìm thấy bài test. Vui lòng thử lại.</p>
            <Button onClick={() => navigate(createPageUrl("StudentPortal"))}>
              Quay lại trang chủ
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalQuestions = test.questions?.length || 0;
  const progress = totalQuestions > 0 ? ((currentQuestion + 1) / totalQuestions) * 100 : 0;
  const currentQ = test.questions?.[currentQuestion];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{test.test_name}</h1>
              <p className="text-gray-600">{test.description}</p>
            </div>
            <Badge className="bg-purple-600">
              <Brain className="w-4 h-4 mr-2" />
              {test.test_type}
            </Badge>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-gray-600">
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {test.duration_minutes} phút
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              {answeredCount}/{totalQuestions} câu đã trả lời
            </span>
          </div>
        </motion.div>

        {/* Progress */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Câu {currentQuestion + 1} / {totalQuestions}
              </span>
              <span className="text-sm font-medium text-gray-700">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </CardContent>
        </Card>

        {/* Question Card */}
        {currentQ && (
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-xl">
                  {currentQ.question_text}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={answers[currentQ.question_id] || ""}
                  onValueChange={(value) => handleAnswerChange(currentQ.question_id, value)}
                >
                  <div className="space-y-3">
                    {currentQ.options?.map((option, idx) => (
                      <div key={idx} className="flex items-center space-x-3 p-4 rounded-lg border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all cursor-pointer">
                        <RadioGroupItem value={option.option_text} id={`option-${idx}`} />
                        <Label htmlFor={`option-${idx}`} className="flex-1 cursor-pointer">
                          {option.option_text}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            variant="outline"
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Câu trước
          </Button>
          
          {currentQuestion < totalQuestions - 1 ? (
            <Button
              onClick={handleNext}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 gap-2"
            >
              Câu tiếp
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={submitting || answeredCount < totalQuestions}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang nộp bài...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Nộp bài
                </>
              )}
            </Button>
          )}
        </div>

        {/* Warning if not all answered */}
        {currentQuestion === totalQuestions - 1 && answeredCount < totalQuestions && (
          <Alert className="mt-4 border-orange-500 bg-orange-50">
            <AlertDescription className="text-orange-800">
              Bạn còn {totalQuestions - answeredCount} câu chưa trả lời. Vui lòng hoàn thành tất cả câu hỏi trước khi nộp bài.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}
