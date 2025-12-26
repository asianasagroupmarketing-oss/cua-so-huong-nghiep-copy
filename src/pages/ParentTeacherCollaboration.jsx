import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Users, 
  MessageSquare, 
  Send,
  GraduationCap,
  BookOpen
} from "lucide-react";
import { motion } from "framer-motion";

export default function ParentTeacherCollaboration() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const currentUser = await base44.auth.me();
      
      if (!['parent', 'teacher', 'counselor'].includes(currentUser.user_role)) {
        alert("Tính năng này chỉ dành cho phụ huynh, giáo viên và tư vấn viên");
        navigate(createPageUrl("Home"));
        return;
      }
      
      setUser(currentUser);
      
      if (currentUser.user_role === 'parent') {
        // Load child data
        if (currentUser.child_student_code) {
          const allUsers = await base44.entities.User.list();
          const child = allUsers.find(u => u.student_code === currentUser.child_student_code);
          if (child) {
            setStudents([child]);
            setSelectedStudent(child);
            
            // Load messages for this student
            const msgs = await base44.entities.CollaborationMessage?.list() || [];
            const studentMsgs = msgs.filter(m => m.student_email === child.email);
            setMessages(studentMsgs);
          }
        }
      } else {
        // Load all students for teachers/counselors
        const allUsers = await base44.entities.User.list();
        const studentsList = allUsers.filter(u => u.user_role === 'student');
        setStudents(studentsList);
      }
      
    } catch (error) {
      console.error("Error loading collaboration data:", error);
    }
    setLoading(false);
  };

  const handleStudentSelect = async (student) => {
    setSelectedStudent(student);
    
    // Load messages for selected student
    try {
      const msgs = await base44.entities.CollaborationMessage?.list() || [];
      const studentMsgs = msgs.filter(m => m.student_email === student.email)
        .sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
      setMessages(studentMsgs);
    } catch (error) {
      console.error("Error loading messages:", error);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !selectedStudent) return;
    
    try {
      await base44.entities.CollaborationMessage.create({
        student_email: selectedStudent.email,
        sender_email: user.email,
        sender_role: user.user_role,
        sender_name: user.full_name,
        message: message.trim()
      });
      
      // Reload messages
      await handleStudentSelect(selectedStudent);
      setMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Lỗi khi gửi tin nhắn: " + error.message);
    }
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
            <Users className="w-10 h-10 text-green-600" />
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Đồng hành cùng gia đình</h1>
              <p className="text-gray-600">Kết nối phụ huynh - giáo viên - học sinh</p>
            </div>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Student List */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                {user?.user_role === 'parent' ? 'Con của tôi' : 'Danh sách học sinh'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {students.length === 0 && (
                  <p className="text-gray-500 text-sm text-center py-4">
                    {user?.user_role === 'parent' 
                      ? 'Chưa liên kết với học sinh nào' 
                      : 'Chưa có học sinh nào'}
                  </p>
                )}
                {students.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => handleStudentSelect(student)}
                    className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                      selectedStudent?.id === student.id
                        ? 'border-purple-600 bg-purple-50'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold">
                        {student.full_name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{student.full_name}</p>
                        <p className="text-sm text-gray-600">
                          {student.grade && `Lớp ${student.grade}`}
                          {student.class_name && ` - ${student.class_name}`}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                {selectedStudent ? `Trao đổi về ${selectedStudent.full_name}` : 'Chọn học sinh'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedStudent ? (
                <div className="text-center py-12 text-gray-500">
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p>Vui lòng chọn học sinh để bắt đầu trao đổi</p>
                </div>
              ) : (
                <div>
                  {/* Messages */}
                  <div className="h-96 overflow-y-auto mb-4 space-y-4 p-4 bg-gray-50 rounded-lg">
                    {messages.length === 0 && (
                      <p className="text-center text-gray-500 py-8">
                        Chưa có tin nhắn nào. Hãy bắt đầu cuộc trò chuyện!
                      </p>
                    )}
                    {messages.map((msg) => {
                      const isMe = msg.sender_email === user.email;
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-md ${isMe ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200'} rounded-lg p-3`}>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-sm">{msg.sender_name}</span>
                              <Badge className={isMe ? 'bg-blue-700' : 'bg-gray-200 text-gray-700'}>
                                {msg.sender_role === 'parent' ? 'Phụ huynh' : 
                                 msg.sender_role === 'teacher' ? 'Giáo viên' : 'Tư vấn'}
                              </Badge>
                            </div>
                            <p className={`text-sm ${isMe ? 'text-white' : 'text-gray-700'}`}>
                              {msg.message}
                            </p>
                            <p className={`text-xs mt-1 ${isMe ? 'text-blue-200' : 'text-gray-500'}`}>
                              {new Date(msg.created_date).toLocaleString('vi-VN')}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Input */}
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Nhập tin nhắn..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      rows={2}
                      className="flex-1"
                    />
                    <Button 
                      onClick={handleSendMessage}
                      disabled={!message.trim()}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Send className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <Card className="border-2 border-blue-200">
            <CardContent className="p-6 text-center">
              <Users className="w-12 h-12 mx-auto mb-3 text-blue-600" />
              <h3 className="font-bold text-lg text-gray-900 mb-2">Kết nối 3 bên</h3>
              <p className="text-sm text-gray-600">Phụ huynh, giáo viên và tư vấn viên cùng đồng hành</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-green-200">
            <CardContent className="p-6 text-center">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 text-green-600" />
              <h3 className="font-bold text-lg text-gray-900 mb-2">Trao đổi trực tiếp</h3>
              <p className="text-sm text-gray-600">Chia sẻ thông tin và định hướng cho học sinh</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-purple-200">
            <CardContent className="p-6 text-center">
              <BookOpen className="w-12 h-12 mx-auto mb-3 text-purple-600" />
              <h3 className="font-bold text-lg text-gray-900 mb-2">Theo dõi tiến độ</h3>
              <p className="text-sm text-gray-600">Cập nhật kết quả test và tiến trình học tập</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}