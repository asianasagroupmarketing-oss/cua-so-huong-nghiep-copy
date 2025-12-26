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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  ArrowLeft, 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  Clock,
  BookOpen,
  Target,
  Loader2,
  Brain,
  Info
} from "lucide-react";
import { motion } from "framer-motion";

export default function TestDetail() {
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [questionForm, setQuestionForm] = useState({
    question_id: "",
    question_text: "",
    options: [
      { option_text: "Hoàn toàn đúng", dimension: "R", score: 5 },
      { option_text: "Đúng", dimension: "R", score: 4 },
      { option_text: "Trung lập", dimension: "R", score: 3 },
      { option_text: "Không đúng", dimension: "R", score: 2 },
      { option_text: "Hoàn toàn không đúng", dimension: "R", score: 1 }
    ]
  });

  useEffect(() => {
    loadTest();
  }, []);

  const loadTest = async () => {
    setLoading(true);
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const testId = urlParams.get('id');
      
      if (!testId) {
        navigate(createPageUrl("AdminPanel"));
        return;
      }
      
      const tests = await base44.entities.CareerTest.list();
      const currentTest = tests.find(t => t.id === testId);
      
      if (!currentTest) {
        alert("Không tìm thấy bài test");
        navigate(createPageUrl("AdminPanel"));
        return;
      }
      
      setTest(currentTest);
    } catch (error) {
      console.error("Error loading test:", error);
    }
    setLoading(false);
  };

  const handleAddQuestion = () => {
    setEditingQuestion(null);
    setQuestionForm({
      question_id: `q${(test.questions?.length || 0) + 1}`,
      question_text: "",
      options: [
        { option_text: "Hoàn toàn đúng", dimension: test.test_type === 'holland' ? "R" : "A", score: 5 },
        { option_text: "Đúng", dimension: test.test_type === 'holland' ? "R" : "A", score: 4 },
        { option_text: "Trung lập", dimension: test.test_type === 'holland' ? "R" : "A", score: 3 },
        { option_text: "Không đúng", dimension: test.test_type === 'holland' ? "R" : "A", score: 2 },
        { option_text: "Hoàn toàn không đúng", dimension: test.test_type === 'holland' ? "R" : "A", score: 1 }
      ]
    });
    setShowQuestionModal(true);
  };

  const handleEditQuestion = (question, index) => {
    setEditingQuestion(index);
    setQuestionForm({ ...question });
    setShowQuestionModal(true);
  };

  const handleSaveQuestion = async () => {
    setIsSubmitting(true);
    try {
      const updatedQuestions = test.questions ? [...test.questions] : [];
      
      if (editingQuestion !== null) {
        updatedQuestions[editingQuestion] = questionForm;
      } else {
        updatedQuestions.push(questionForm);
      }
      
      await base44.entities.CareerTest.update(test.id, {
        questions: updatedQuestions,
        total_questions: updatedQuestions.length
      });
      
      await loadTest();
      setShowQuestionModal(false);
    } catch (error) {
      console.error("Error saving question:", error);
      alert("Lỗi khi lưu câu hỏi: " + error.message);
    }
    setIsSubmitting(false);
  };

  const handleDeleteQuestion = async (index) => {
    if (!confirm("Bạn có chắc chắn muốn xóa câu hỏi này?")) return;
    
    try {
      const updatedQuestions = test.questions.filter((_, i) => i !== index);
      await base44.entities.CareerTest.update(test.id, {
        questions: updatedQuestions,
        total_questions: updatedQuestions.length
      });
      await loadTest();
    } catch (error) {
      console.error("Error deleting question:", error);
      alert("Lỗi khi xóa câu hỏi: " + error.message);
    }
  };

  const updateOption = (optionIndex, field, value) => {
    const newOptions = [...questionForm.options];
    newOptions[optionIndex] = { ...newOptions[optionIndex], [field]: value };
    setQuestionForm({ ...questionForm, options: newOptions });
  };

  const addOption = () => {
    setQuestionForm({
      ...questionForm,
      options: [...questionForm.options, { option_text: "", dimension: "R", score: 1 }]
    });
  };

  const removeOption = (index) => {
    setQuestionForm({
      ...questionForm,
      options: questionForm.options.filter((_, i) => i !== index)
    });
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

  if (!test) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <Link to={createPageUrl("AdminPanel")}>
          <Button variant="outline" className="mb-6 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Button>
        </Link>

        {/* Test Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">{test.test_name}</h1>
                <p className="text-gray-600">{test.description}</p>
              </div>
              <Badge className="bg-purple-600 text-lg px-4 py-2">
                {test.test_type}
              </Badge>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Số câu hỏi</p>
                  <p className="text-2xl font-bold text-gray-900">{test.questions?.length || 0}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Thời gian</p>
                  <p className="text-2xl font-bold text-gray-900">{test.duration_minutes} phút</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <Target className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Trạng thái</p>
                  <Badge className={test.is_active ? 'bg-green-600' : 'bg-gray-600'}>
                    {test.is_active ? 'Hoạt động' : 'Tạm dừng'}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <Brain className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Lượt làm</p>
                  <p className="text-2xl font-bold text-gray-900">0</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scoring Info */}
        <Alert className="mb-6 border-blue-500 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-900">
            <strong>Cách tính điểm:</strong> Mỗi câu hỏi có từ 1-5 điểm tùy thuộc vào độ phù hợp. 
            Điểm được cộng vào từng dimension (R, I, A, S, E, C). 
            Top 3 dimensions cao nhất sẽ được dùng để gợi ý nghề nghiệp và tổ hợp môn.
          </AlertDescription>
        </Alert>

        {/* Questions List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">Danh sách câu hỏi ({test.questions?.length || 0})</CardTitle>
              <Button onClick={handleAddQuestion} className="bg-purple-600 hover:bg-purple-700">
                <Plus className="w-4 h-4 mr-2" />
                Thêm câu hỏi
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {test.questions?.map((question, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-2 border-purple-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 mb-2">{question.question_text}</h3>
                        <div className="space-y-2">
                          {question.options?.map((option, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-3 p-2 bg-white/60 rounded-lg">
                              <span className="text-sm text-gray-700">{option.option_text}</span>
                              <Badge variant="outline" className="text-xs">
                                {option.dimension}
                              </Badge>
                              <Badge className="bg-blue-600 text-xs">
                                {option.score} điểm
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleEditQuestion(question, index)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600" onClick={() => handleDeleteQuestion(index)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}

              {(!test.questions || test.questions.length === 0) && (
                <div className="text-center py-12 text-gray-500">
                  <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p>Chưa có câu hỏi nào. Hãy thêm câu hỏi đầu tiên!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Question Modal */}
      <Dialog open={showQuestionModal} onOpenChange={setShowQuestionModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingQuestion !== null ? 'Sửa câu hỏi' : 'Thêm câu hỏi mới'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div>
              <Label>ID câu hỏi *</Label>
              <Input 
                value={questionForm.question_id} 
                onChange={(e) => setQuestionForm({...questionForm, question_id: e.target.value})}
                disabled={editingQuestion !== null}
              />
            </div>
            
            <div>
              <Label>Nội dung câu hỏi *</Label>
              <Textarea 
                value={questionForm.question_text} 
                onChange={(e) => setQuestionForm({...questionForm, question_text: e.target.value})}
                rows={3}
                placeholder="Bạn thích làm việc với..."
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <Label>Các đáp án</Label>
                <Button size="sm" onClick={addOption} variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Thêm đáp án
                </Button>
              </div>

              <div className="space-y-3 border border-gray-200 rounded-lg p-4 max-h-96 overflow-y-auto">
                {questionForm.options?.map((option, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-end p-3 bg-gray-50 rounded-lg">
                    <div className="col-span-6">
                      <Label className="text-xs">Nội dung đáp án</Label>
                      <Input 
                        value={option.option_text}
                        onChange={(e) => updateOption(idx, 'option_text', e.target.value)}
                        placeholder="Hoàn toàn đúng"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label className="text-xs">Dimension</Label>
                      <Input 
                        value={option.dimension}
                        onChange={(e) => updateOption(idx, 'dimension', e.target.value)}
                        placeholder="R"
                        maxLength={1}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label className="text-xs">Điểm</Label>
                      <Input 
                        type="number"
                        value={option.score}
                        onChange={(e) => updateOption(idx, 'score', parseInt(e.target.value) || 0)}
                        min={1}
                        max={10}
                      />
                    </div>
                    <div className="col-span-2 flex items-center justify-center">
                      {idx > 0 && (
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-red-600"
                          onClick={() => removeOption(idx)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-gray-500 mt-2">
                Tổng số đáp án: {questionForm.options?.length || 0}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowQuestionModal(false)}>Hủy</Button>
            <Button onClick={handleSaveQuestion} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Lưu câu hỏi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}