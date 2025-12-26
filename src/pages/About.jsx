import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Target, 
  Users, 
  BookOpen, 
  Award, 
  Heart,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Lightbulb,
  TrendingUp,
  Send,
  CheckCircle,
  ExternalLink,
  FileText
} from "lucide-react";
import { motion } from "framer-motion";

export default function About() {
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const missions = [
    {
      icon: Target,
      title: "Sứ mệnh",
      description: "Giúp học sinh hiểu rõ bản thân và tự tin lựa chọn con đường phù hợp với tính cách và đam mê của mình",
      color: "from-blue-600 to-cyan-600"
    },
    {
      icon: Lightbulb,
      title: "Phương pháp",
      description: "Sử dụng mô hình Holland RIASEC được công nhận quốc tế để phân tích tính cách nghề nghiệp",
      color: "from-purple-600 to-pink-600"
    },
    {
      icon: Users,
      title: "Đối tượng",
      description: "Học sinh lớp 9 & 12 và giáo viên tư vấn định hướng nghề nghiệp tại các trường",
      color: "from-green-600 to-emerald-600"
    }
  ];

  const features = [
    { icon: BookOpen, title: "Trắc nghiệm khoa học", desc: "Dựa trên mô hình Holland RIASEC" },
    { icon: TrendingUp, title: "Phân tích AI", desc: "Công nghệ trí tuệ nhân tạo hiện đại" },
    { icon: Award, title: "Gợi ý chính xác", desc: "Nghề nghiệp phù hợp với năng lực" },
    { icon: Heart, title: "Đồng hành", desc: "Phụ huynh & giáo viên cùng tham gia" }
  ];

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");
    setSubmitSuccess(false);

    try {
      // Send email using Core.SendEmail integration
      await base44.integrations.Core.SendEmail({
        to: "contact@careerpath9.vn",
        subject: `[Liên hệ] ${contactForm.subject}`,
        body: `
Tên: ${contactForm.name}
Email: ${contactForm.email}
Số điện thoại: ${contactForm.phone}

Nội dung:
${contactForm.message}
        `
      });

      setSubmitSuccess(true);
      setContactForm({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
      });

      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
    } catch (error) {
      console.error("Error sending contact email:", error);
      setSubmitError("Có lỗi xảy ra khi gửi tin nhắn. Vui lòng thử lại sau.");
    }

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-100/50 via-purple-100/30 to-pink-100/50"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <Badge className="mb-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 text-lg">
              <GraduationCap className="w-5 h-5 mr-2" />
              Về Chúng Tôi
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              CareerPath9
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-700 mb-4 max-w-3xl mx-auto">
              Đồng hành cùng học sinh lớp 9 & 12 trên con đường khám phá tương lai
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission Cards */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {missions.map((mission, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <Card className="border-2 border-gray-100 hover:border-purple-200 hover:shadow-2xl transition-all duration-300 h-full">
                  <CardContent className="p-8">
                    <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r ${mission.color} rounded-2xl mb-6 shadow-lg`}>
                      <mission.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4 text-gray-900">{mission.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{mission.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Project */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card className="border-2 border-purple-200 shadow-2xl">
              <CardContent className="p-8 md:p-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-6 text-center bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Về dự án "Cửa Sổ Nghề Nghiệp"
                </h2>
                
                <div className="space-y-6 text-gray-700 leading-relaxed">
                  <p className="text-lg">
                    Tên gọi <strong>"Cửa Sổ Nghề Nghiệp"</strong> được chọn bởi vì chúng ta – các em học sinh lớp 9 & 12 – như đang đứng trước một cánh cửa mở ra tương lai, nơi có thể nhìn thấy nhiều lựa chọn nghề nghiệp khác nhau ở phía trước. Việc "mở cửa sổ" ở đây tượng trưng cho việc khám phá bản thân, tiếp cận thông tin ngành nghề và thị trường lao động, từ đó tìm ra hướng đi phù hợp.
                  </p>
                  
                  <p>
                    Website này được xây dựng nhằm mục tiêu giúp các em học sinh xác định nghề nghiệp, hiểu rõ sở thích và năng lực của mình, cũng như hiểu được bối cảnh nhu cầu nghề nghiệp của xã hội — theo đúng định hướng của Đề án <strong>"Giáo dục hướng nghiệp và định hướng phân luồng học sinh trong giáo dục phổ thông giai đoạn 2018‑2025"</strong> được phê duyệt tại <strong>Quyết định 522/QĐ-TTg</strong>.
                  </p>
                  
                  <div className="bg-blue-50 border-l-4 border-blue-600 p-6 rounded-r-lg">
                    <div className="flex items-start gap-3 mb-3">
                      <FileText className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-blue-900 mb-2">Theo Quyết định 522/QĐ-TTg:</p>
                        <p className="mb-3">
                          Việc giáo dục hướng nghiệp và phân luồng học sinh là một nhiệm vụ trọng tâm của giáo dục phổ thông, nhằm kết nối giữa năng lực, sở thích cá nhân của học sinh với yêu cầu phát triển kinh tế – xã hội của đất nước.
                        </p>
                        <a 
                          href="https://vanban.chinhphu.vn/default.aspx?pageid=27160&docid=193710"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Xem toàn văn Quyết định 522/QĐ-TTg
                        </a>
                      </div>
                    </div>
                  </div>
                  
                  <p>
                    Website <strong>"Cửa Sổ Nghề Nghiệp"</strong> chính là một công cụ hỗ trợ để thực hiện mục tiêu này — bằng cách cung cấp thông tin ngành nghề, trắc nghiệm, lời khuyên và hướng dẫn giúp học sinh chuẩn bị cho giai đoạn chuyển tiếp và định hướng nghề nghiệp tương lai.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">
              Điểm nổi bật
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
              >
                <Card className="text-center p-6 border-2 border-gray-100 hover:border-purple-300 hover:shadow-lg transition-all duration-300">
                  <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mb-4">
                    <feature.icon className="w-7 h-7 text-purple-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Liên hệ với chúng tôi
              </h2>
              <p className="text-gray-600">Hãy để lại thông tin, chúng tôi sẽ liên hệ lại sớm nhất</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {/* Contact Info */}
              <Card className="border-2 border-purple-200 shadow-xl">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold mb-6 text-gray-900">Thông tin liên hệ</h3>
                  
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <Mail className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">Email</h4>
                        <a href="mailto:contact@careerpath9.vn" className="text-gray-600 hover:text-blue-600">
                          contact@careerpath9.vn
                        </a>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <Phone className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">Hotline</h4>
                        <p className="text-gray-600">1900 xxxx</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">Địa chỉ</h4>
                        <p className="text-gray-600">Bà Rịa Vũng Tàu, Hồ Chí Minh</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-xl">
                    <h4 className="font-semibold text-gray-900 mb-4">Giờ làm việc</h4>
                    <div className="space-y-2 text-gray-600">
                      <p>Thứ 2 - Thứ 6: 8:00 - 17:00</p>
                      <p>Thứ 7: 8:00 - 12:00</p>
                      <p>Chủ nhật: Nghỉ</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Form */}
              <Card className="border-2 border-purple-200 shadow-xl">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold mb-6 text-gray-900">Gửi tin nhắn</h3>

                  {submitSuccess && (
                    <Alert className="mb-6 border-green-500 bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-800">
                        Tin nhắn của bạn đã được gửi thành công! Chúng tôi sẽ liên hệ lại sớm.
                      </AlertDescription>
                    </Alert>
                  )}

                  {submitError && (
                    <Alert className="mb-6 border-red-500 bg-red-50">
                      <AlertDescription className="text-red-800">
                        {submitError}
                      </AlertDescription>
                    </Alert>
                  )}

                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="name" className="text-gray-900">Họ và tên *</Label>
                      <Input
                        id="name"
                        value={contactForm.name}
                        onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                        placeholder="Nhập họ và tên"
                        required
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="email" className="text-gray-900">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                        placeholder="your@email.com"
                        required
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone" className="text-gray-900">Số điện thoại</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({...contactForm, phone: e.target.value})}
                        placeholder="0xxx xxx xxx"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="subject" className="text-gray-900">Tiêu đề *</Label>
                      <Input
                        id="subject"
                        value={contactForm.subject}
                        onChange={(e) => setContactForm({...contactForm, subject: e.target.value})}
                        placeholder="Vấn đề cần hỗ trợ"
                        required
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="message" className="text-gray-900">Nội dung *</Label>
                      <Textarea
                        id="message"
                        value={contactForm.message}
                        onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                        placeholder="Nhập nội dung tin nhắn..."
                        required
                        rows={5}
                        className="mt-1"
                      />
                    </div>

                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Đang gửi...
                        </div>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Gửi tin nhắn
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}