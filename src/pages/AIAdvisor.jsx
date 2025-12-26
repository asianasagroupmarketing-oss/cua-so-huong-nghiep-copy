
import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Send, 
  Bot,
  Sparkles,
  Brain,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AIAdvisor() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [session, setSession] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const currentUser = await base44.auth.me();
      
      if (!currentUser) {
        navigate(createPageUrl("Home"));
        return;
      }
      
      setUser(currentUser);
      
      // Load or create chat session
      const sessions = await base44.entities.ChatSession.filter({ 
        user_email: currentUser.email,
        is_active: true 
      });
      
      if (sessions.length > 0) {
        const existingSession = sessions[0];
        setSession(existingSession);
        setMessages(existingSession.messages || []);
      } else {
        // Create new session with welcome message
        const welcomeMessages = [
          {
            role: 'assistant',
            content: `Xin chào ${currentUser.full_name}! 👋 Tôi là trợ lý AI hướng nghiệp của bạn. Tôi có thể giúp bạn:\n\n- Tìm hiểu về các nghề nghiệp phù hợp\n- Giải thích kết quả trắc nghiệm của bạn\n- Gợi ý trường đại học và ngành học\n- Trả lời các câu hỏi về định hướng nghề nghiệp\n\nBạn muốn trao đổi về điều gì?`,
            timestamp: new Date().toISOString()
          }
        ];
        
        const newSession = await base44.entities.ChatSession.create({
          user_email: currentUser.email,
          user_role: currentUser.user_role,
          session_type: 'general',
          messages: welcomeMessages,
          last_message_at: new Date().toISOString(),
          is_active: true
        });
        
        setSession(newSession);
        setMessages(welcomeMessages);
      }
      
    } catch (error) {
      console.error("Error loading AI Advisor:", error);
      navigate(createPageUrl("Home"));
    }
    setLoading(false);
  };

  const generateSystemPrompt = async () => {
    try {
      const currentUser = await base44.auth.me();
      
      // Load user's test results
      const testResults = await base44.entities.TestResult.filter({ 
        student_email: currentUser.email 
      });
      
      // Load subject combinations
      const combinations = await base44.entities.SubjectCombination.list();
      
      // Load careers
      const careers = await base44.entities.Career.list();
      
      const latestResult = testResults.sort((a, b) => 
        new Date(b.created_date) - new Date(a.created_date)
      )[0];
      
      let contextPrompt = `Bạn là AI Advisor chuyên tư vấn hướng nghiệp cho học sinh THCS & THPT tại Việt Nam.
      
Thông tin học sinh:
- Họ tên: ${currentUser.full_name}
- Email: ${currentUser.email}
- Khối: ${currentUser.grade || 'Chưa cập nhật'}
- Lớp: ${currentUser.class_name || 'Chưa cập nhật'}
`;

      if (latestResult) {
        contextPrompt += `
Kết quả test gần nhất:
- Loại test: ${latestResult.test_type}
- Điểm mạnh (Top dimensions): ${latestResult.top_dimensions?.join(', ')}
- Nghề nghiệp gợi ý: ${latestResult.suggested_careers?.join(', ')}
- Tổ hợp môn gợi ý: ${latestResult.suggested_subject_combinations?.join(', ')}
- Điểm chi tiết: ${JSON.stringify(latestResult.dimensions_scores)}
`;
      }
      
      contextPrompt += `
      
Nhiệm vụ của bạn:
1. Tư vấn về nghề nghiệp dựa trên kết quả test Holland RIASEC
2. Giải thích ý nghĩa các dimensions (R-Realistic, I-Investigative, A-Artistic, S-Social, E-Enterprising, C-Conventional)
3. Gợi ý tổ hợp môn phù hợp từ các khối A, B, C, D, Năng khiếu
4. Gợi ý trường đại học và ngành học
5. Trả lời câu hỏi về định hướng nghề nghiệp

Dữ liệu tham khảo:
- Có ${combinations.length} tổ hợp môn trong hệ thống
- Có ${careers.length} nghề nghiệp trong database

Hãy tư vấn thân thiện, chi tiết và khuyến khích học sinh khám phá bản thân.
Sử dụng tiếng Việt, emoji phù hợp và ví dụ cụ thể.`;

      return contextPrompt;
    } catch (error) {
      console.error("Error generating system prompt:", error);
      return `Bạn là AI Advisor chuyên tư vấn hướng nghiệp cho học sinh THCS & THPT tại Việt Nam.`;
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || isSending || !session) return;
    
    const userMessageContent = inputMessage.trim();
    const userMessage = {
      role: 'user',
      content: userMessageContent,
      timestamp: new Date().toISOString()
    };
    
    // Optimistically add user message
    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsSending(true);
    
    try {
      // Generate enhanced system prompt with user context
      const systemPrompt = await generateSystemPrompt();
      
      // Call AI integration
      const aiResponseText = await base44.integrations.Core.InvokeLLM({
        prompt: `${systemPrompt}

Lịch sử hội thoại:
${messages.slice(-5).map(m => `${m.role === 'user' ? 'Học sinh' : 'Tư vấn viên'}: ${m.content}`).join('\n')}

User question: ${userMessageContent}

Hãy trả lời chi tiết, cụ thể với:
1. Phân tích câu hỏi
2. Đưa ra gợi ý dựa trên kết quả test (nếu có)
3. Giải thích rõ ràng
4. Đề xuất hành động tiếp theo
5. Khuyến khích và động viên`,
        add_context_from_internet: false
      });
      
      const assistantMessage = {
        role: 'assistant',
        content: aiResponseText,
        timestamp: new Date().toISOString()
      };
      
      // Update messages with assistant response
      const updatedMessages = [...messages, userMessage, assistantMessage];
      setMessages(updatedMessages);
      
      // Update session
      await base44.entities.ChatSession.update(session.id, {
        messages: updatedMessages,
        last_message_at: new Date().toISOString()
      });
      
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage = {
        role: 'assistant',
        content: 'Xin lỗi, tôi gặp sự cố khi xử lý câu hỏi của bạn. Vui lòng thử lại sau.',
        timestamp: new Date().toISOString()
      };
      // If error occurs, add the error message
      setMessages(prev => [...prev, errorMessage]);
    }
    
    setIsSending(false);
  };

  const suggestedQuestions = [
    "Nghề nào phù hợp với người thích sáng tạo?",
    "Tổ hợp môn A00 học được ngành gì?",
    "Kỹ sư phần mềm cần những kỹ năng gì?",
    "Nghề y có triển vọng không?"
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang kết nối với AI...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="relative">
              <Brain className="w-10 h-10 text-purple-600" />
              <Sparkles className="w-5 h-5 text-yellow-500 absolute -top-1 -right-1" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tư Vấn AI</h1>
              <p className="text-gray-600">Trợ lý hướng nghiệp thông minh</p>
            </div>
          </div>
        </motion.div>

        {/* Chat Container */}
        <Card className="h-[600px] flex flex-col">
          <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-purple-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg">AI Assistant</CardTitle>
                <Badge className="bg-green-600">
                  <div className="w-2 h-2 rounded-full bg-white mr-1 animate-pulse"></div>
                  Online
                </Badge>
              </div>
            </div>
          </CardHeader>

          {/* Messages Area */}
          <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
            <AnimatePresence>
              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                  )}
                  
                  <div className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                    message.role === 'user' 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                      : 'bg-gray-100 text-gray-900'
                  }`}>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                  </div>
                  
                  {message.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center flex-shrink-0 text-white font-bold">
                      {user?.full_name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isSending && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="bg-gray-100 rounded-2xl px-4 py-3">
                  <Loader2 className="w-5 h-5 animate-spin text-gray-600" />
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </CardContent>

          {/* Suggested Questions */}
          {messages.length <= 1 && (
            <div className="px-6 pb-4">
              <p className="text-sm text-gray-600 mb-2">Câu hỏi gợi ý:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedQuestions.map((question, idx) => (
                  <Button
                    key={idx}
                    variant="outline"
                    size="sm"
                    onClick={() => setInputMessage(question)}
                    className="text-xs hover:bg-purple-50 hover:border-purple-300"
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t p-4">
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Nhập câu hỏi của bạn..."
                className="flex-1"
                disabled={isSending}
              />
              <Button 
                type="submit" 
                disabled={isSending || !inputMessage.trim()}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {isSending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
