
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  Users,
  Award,
  BookOpen,
  Target,
  Brain,
  Sparkles,
  ArrowRight,
  School,
  Briefcase
} from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.log("User not authenticated");
    }
    setLoading(false);
  };

  const handleLogin = async () => {
    await base44.auth.redirectToLogin(window.location.href);
  };

  const getDashboardUrl = () => {
    if (!user) return createPageUrl("Home");

    if (user.role === 'admin' || ['super_admin', 'sysadmin', 'so_gd', 'principal'].includes(user.user_role)) {
      return createPageUrl("AdminPanel");
    }

    const roleUrls = {
      student: "StudentPortal",
      parent: "ParentPortal",
      teacher: "TeacherPortal",
      counselor: "TeacherPortal"
    };

    return createPageUrl(roleUrls[user.user_role] || "Home");
  };

  // Define featureRoutes here to be accessible for Link components
  const featureRoutes = {
    'test': createPageUrl("StudentPortal"),
    'career': createPageUrl("CareersExplore"),
    'school': createPageUrl("UniversitiesExplore"),
    'family': createPageUrl("ParentTeacherCollaboration")
  };

  // handleFeatureClick is no longer needed as navigation is handled directly by Link components.
  // The login flow for features would typically involve protected routes redirecting to login.

  const features = [
    {
      key: "test",
      icon: Brain,
      title: "Trắc nghiệm năng lực",
      description: "Holland, MBTI, Gardner - phân tích khoa học về năng lực và sở thích",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&h=400&fit=crop"
    },
    {
      key: "career",
      icon: Target,
      title: "Gợi ý nghề nghiệp",
      description: "AI phân tích và đề xuất nghề nghiệp phù hợp với bạn",
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop"
    },
    {
      key: "school",
      icon: School,
      title: "Định hướng ngành học",
      description: "Tìm hiểu các ngành học, trường đại học và tổ hợp môn",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      image: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=600&h=400&fit=crop"
    },
    {
      key: "family",
      icon: Users,
      title: "Đồng hành cùng gia đình",
      description: "Phụ huynh và giáo viên cùng tham gia hỗ trợ định hướng",
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      image: "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=600&h=400&fit=crop"
    }
  ];

  const stats = [
    { label: "Học sinh", value: "10,000+", icon: Users },
    { label: "Trường học", value: "500+", icon: School },
    { label: "Nghề nghiệp", value: "200+", icon: Briefcase },
    { label: "Độ chính xác", value: "95%", icon: Target }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Hero Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1600&h=900&fit=crop"
            alt="Students"
            className="w-full h-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-100/80 via-purple-100/60 to-pink-100/80"></div>
        </div>

        {/* Animated Background Elements */}
        <motion.div
          className="absolute top-20 left-10 w-20 h-20 bg-blue-400 rounded-full blur-3xl opacity-20 z-0"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 20, 0],
            y: [0, -20, 0]
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-32 h-32 bg-purple-400 rounded-full blur-3xl opacity-20 z-0"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -30, 0],
            y: [0, 30, 0]
          }}
          transition={{ duration: 10, repeat: Infinity }}
        />

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <Badge className="mb-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 text-lg shadow-lg hover:shadow-xl transition-shadow">
              <Sparkles className="w-5 h-5 mr-2" />
              Nền tảng hướng nghiệp thông minh
            </Badge>

            <motion.h1
              className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
              style={{ backgroundSize: '200% auto' }}
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"]
              }}
              transition={{ duration: 5, repeat: Infinity }}
            >
              Cửa Sổ Nghề Nghiệp
            </motion.h1>

            <p className="text-xl md:text-2xl text-gray-700 mb-12 max-w-3xl mx-auto font-medium">
              Khám phá bản thân - Định hướng tương lai - Chọn nghề đúng đắn
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!user ? (
                <>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={handleLogin}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-2xl transition-all"
                    >
                      <GraduationCap className="mr-2 h-5 w-5" />
                      Đăng nhập / Đăng ký
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link to={createPageUrl("About")}>
                      <Button
                        variant="outline"
                        className="border-2 border-purple-600 text-purple-600 hover:bg-purple-50 px-8 py-6 text-lg rounded-full"
                      >
                        Tìm hiểu thêm
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                    </Link>
                  </motion.div>
                </>
              ) : (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link to={getDashboardUrl()}>
                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-2xl transition-all">
                      <Target className="mr-2 h-5 w-5" />
                      Vào trang chính
                    </Button>
                  </Link>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mb-4 shadow-lg">
                  <stat.icon className="w-8 h-8 text-blue-600" />
                </div>
                <motion.div
                  className="text-3xl font-bold text-gray-900 mb-2"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  transition={{ delay: index * 0.1 + 0.3, type: "spring" }}
                  viewport={{ once: true }}
                >
                  {stat.value}
                </motion.div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-bold mb-4 text-gray-900"
            >
              Tính năng nổi bật
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-xl text-gray-600 max-w-2xl mx-auto"
            >
              Hệ thống hướng nghiệp toàn diện với công nghệ AI
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.03 }}
                // Removed onClick and className="cursor-pointer" from here
              >
                <Link to={featureRoutes[feature.key] || getDashboardUrl()} className="block h-full">
                  <Card className="border-2 border-gray-100 hover:border-purple-300 hover:shadow-2xl transition-all duration-300 overflow-hidden h-full cursor-pointer">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={feature.image}
                        alt={feature.title}
                        className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                      <div className={`absolute bottom-4 left-4 inline-flex items-center justify-center w-12 h-12 ${feature.bgColor} rounded-xl backdrop-blur-sm`}>
                        <feature.icon className={`w-6 h-6 ${feature.color}`} />
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <h3 className="text-2xl font-bold mb-3 text-gray-900">{feature.title}</h3>
                      <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works with Images */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-bold mb-4 text-gray-900"
            >
              Cách thức hoạt động
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Làm trắc nghiệm",
                desc: "Hoàn thành các bài test năng lực và sở thích",
                icon: BookOpen,
                image: "https://images.unsplash.com/photo-1516534775068-ba3e7458af70?w=400&h=300&fit=crop"
              },
              {
                step: "2",
                title: "Phân tích kết quả",
                desc: "AI phân tích và đưa ra báo cáo chi tiết",
                icon: Brain,
                image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop"
              },
              {
                step: "3",
                title: "Nhận gợi ý",
                desc: "Nhận định hướng nghề nghiệp phù hợp nhất",
                icon: Award,
                image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=400&h=300&fit=crop"
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="relative mb-6">
                  <motion.div
                    className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 text-white text-3xl font-bold rounded-full shadow-2xl"
                    whileHover={{ scale: 1.1, rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    {item.step}
                  </motion.div>
                  {index < 2 && (
                    <motion.div
                      className="hidden md:block absolute top-1/2 left-full w-full h-1 bg-gradient-to-r from-purple-300 to-transparent -translate-y-1/2"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.2 + 0.5 }}
                    />
                  )}
                </div>

                <div className="mb-4 rounded-xl overflow-hidden shadow-lg">
                  <img src={item.image} alt={item.title} className="w-full h-48 object-cover" />
                </div>

                <div className="mb-4">
                  <item.icon className="w-10 h-10 mx-auto text-purple-600" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-900">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.02 }}
          >
            <Card className="border-0 bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-2xl overflow-hidden relative">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 1 }}
              />
              <CardContent className="p-12 relative z-10">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                >
                  <GraduationCap className="w-16 h-16 mx-auto mb-6" />
                </motion.div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Sẵn sàng khám phá tương lai?
                </h2>
                <p className="text-xl mb-8 opacity-90">
                  Hãy bắt đầu hành trình định hướng nghề nghiệp của bạn ngay hôm nay
                </p>
                {!user ? (
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={handleLogin}
                      className="bg-white text-purple-600 hover:bg-gray-100 px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-2xl transition-all"
                    >
                      Bắt đầu ngay - Miễn phí
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link to={getDashboardUrl()}>
                      <Button
                        className="bg-white text-purple-600 hover:bg-gray-100 px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-2xl transition-all"
                      >
                        Vào trang chính
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                    </Link>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
