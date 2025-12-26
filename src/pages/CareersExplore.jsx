import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Briefcase, 
  Search, 
  TrendingUp,
  Target,
  Sparkles,
  DollarSign,
  BookOpen,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CareersExplore() {
  const [careers, setCareers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [careersData, categoriesData] = await Promise.all([
        base44.entities.Career.list(),
        base44.entities.CareerCategory?.list() || Promise.resolve([])
      ]);
      
      setCareers(careersData);
      setCategories(categoriesData);
    } catch (error) {
      console.error("Error loading careers:", error);
    }
    setLoading(false);
  };

  const filteredCareers = careers.filter(career => {
    const matchesSearch = 
      career.career_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      career.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = 
      selectedCategory === "all" || career.category_id === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Group careers by category
  const groupedCareers = {};
  categories.forEach(cat => {
    const catCareers = filteredCareers.filter(c => c.category_id === cat.id);
    if (catCareers.length > 0) {
      groupedCareers[cat.id] = {
        category: cat,
        careers: catCareers
      };
    }
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-purple-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-gray-600 font-medium">Đang tải dữ liệu...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <div className="flex items-center gap-4 mb-6">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center shadow-xl"
            >
              <Briefcase className="w-8 h-8 text-white" />
            </motion.div>
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-600 via-pink-600 to-purple-600 bg-clip-text text-transparent">
                Khám Phá Nghề Nghiệp
              </h1>
              <p className="text-gray-600 text-lg mt-2">Tìm hiểu về các nghề nghiệp và định hướng phù hợp</p>
            </div>
          </div>
        </motion.div>

        {/* Search & Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-2 border-orange-100 shadow-xl mb-10 overflow-hidden">
            <CardContent className="p-8">
              <div className="space-y-6">
                {/* Search */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Search className="w-5 h-5 text-orange-600" />
                    Tìm kiếm nghề nghiệp
                  </label>
                  <motion.div 
                    className="relative"
                    whileFocus={{ scale: 1.01 }}
                  >
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="Nhập tên nghề nghiệp..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-12 h-14 text-lg border-2 border-gray-200 focus:border-orange-500 rounded-xl transition-all"
                    />
                  </motion.div>
                </div>
                
                {/* Filter by Category */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-3 block">
                    Lọc theo nhóm ngành
                  </label>
                  <div className="flex flex-wrap gap-3">
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button
                        onClick={() => setSelectedCategory("all")}
                        variant={selectedCategory === "all" ? "default" : "outline"}
                        size="lg"
                        className={`rounded-xl font-semibold transition-all ${
                          selectedCategory === "all" 
                            ? "bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg" 
                            : "hover:bg-orange-50 hover:border-orange-300"
                        }`}
                      >
                        Tất cả ({careers.length})
                      </Button>
                    </motion.div>
                    {categories.map(cat => (
                      <motion.div 
                        key={cat.id}
                        whileHover={{ scale: 1.05, y: -2 }} 
                        whileTap={{ scale: 0.95 }}
                      >
                        <Button
                          onClick={() => setSelectedCategory(cat.id)}
                          variant="outline"
                          size="lg"
                          className="rounded-xl font-semibold transition-all hover:shadow-lg"
                          style={
                            selectedCategory === cat.id 
                              ? { 
                                  backgroundColor: cat.color, 
                                  color: 'white',
                                  borderColor: cat.color,
                                  boxShadow: `0 4px 14px ${cat.color}40`
                                } 
                              : {}
                          }
                        >
                          <span className="mr-2 text-xl">{cat.icon}</span>
                          {cat.category_name}
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Results by Category */}
        <AnimatePresence mode="wait">
          {Object.entries(groupedCareers).map(([catId, { category, careers: catCareers }], groupIndex) => (
            <motion.div
              key={catId}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ delay: groupIndex * 0.1 }}
              className="mb-12"
            >
              {/* Category Header */}
              <motion.div 
                className="flex items-center gap-4 mb-6 p-6 rounded-2xl shadow-lg"
                style={{ 
                  background: `linear-gradient(135deg, ${category.color}15, ${category.color}05)`,
                  borderLeft: `6px solid ${category.color}`
                }}
                whileHover={{ scale: 1.01, x: 5 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  className="text-5xl"
                >
                  {category.icon}
                </motion.div>
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-gray-900">{category.category_name}</h2>
                  <p className="text-gray-600 mt-1">{category.description}</p>
                </div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="px-6 py-3 rounded-xl font-bold text-white shadow-lg"
                  style={{ backgroundColor: category.color }}
                >
                  {catCareers.length} nghề
                </motion.div>
              </motion.div>

              {/* Career Cards */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {catCareers.map((career, index) => (
                  <motion.div
                    key={career.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    className="group"
                  >
                    <Card className="border-2 border-gray-100 hover:border-orange-300 hover:shadow-2xl transition-all h-full overflow-hidden relative">
                      {/* Gradient overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/0 to-pink-500/0 group-hover:from-orange-500/5 group-hover:to-pink-500/5 transition-all duration-500" />
                      
                      <CardHeader className="relative">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <motion.div
                              whileHover={{ rotate: 360 }}
                              transition={{ duration: 0.5 }}
                              className="text-4xl"
                            >
                              {category.icon}
                            </motion.div>
                            <div>
                              <CardTitle className="text-xl group-hover:text-orange-600 transition-colors">
                                {career.career_name}
                              </CardTitle>
                              <Badge 
                                variant="outline" 
                                className="mt-2 text-xs"
                                style={{ borderColor: category.color, color: category.color }}
                              >
                                {category.category_name}
                              </Badge>
                            </div>
                          </div>
                          {career.is_popular && (
                            <motion.div
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                            >
                              <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg">
                                <Sparkles className="w-3 h-3 mr-1" />
                                Hot
                              </Badge>
                            </motion.div>
                          )}
                        </div>
                      </CardHeader>
                      
                      <CardContent className="relative">
                        <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
                          {career.description}
                        </p>
                        
                        {career.holland_types && career.holland_types.length > 0 && (
                          <motion.div 
                            className="mb-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                          >
                            <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1">
                              <Target className="w-3 h-3" />
                              Nhóm Holland:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {career.holland_types.map((type, idx) => (
                                <motion.div
                                  key={idx}
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                >
                                  <Badge className="bg-purple-600 text-white text-xs shadow-md">
                                    {type}
                                  </Badge>
                                </motion.div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                        
                        <div className="space-y-3">
                          {career.average_salary && (
                            <motion.div 
                              className="flex items-center gap-2 text-sm text-gray-700 p-2 rounded-lg bg-green-50 group-hover:bg-green-100 transition-colors"
                              whileHover={{ x: 5 }}
                            >
                              <DollarSign className="w-4 h-4 text-green-600" />
                              <span className="font-medium">{career.average_salary}</span>
                            </motion.div>
                          )}
                          
                          {career.job_outlook && (
                            <motion.div 
                              className="flex items-center gap-2 text-sm text-gray-700 p-2 rounded-lg bg-blue-50 group-hover:bg-blue-100 transition-colors"
                              whileHover={{ x: 5 }}
                            >
                              <TrendingUp className="w-4 h-4 text-blue-600" />
                              <span className="font-medium">{career.job_outlook}</span>
                            </motion.div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredCareers.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Briefcase className="w-24 h-24 mx-auto mb-6 text-gray-300" />
            </motion.div>
            <p className="text-gray-500 text-xl font-medium">Không tìm thấy nghề nghiệp phù hợp</p>
            <p className="text-gray-400 mt-2">Thử tìm kiếm với từ khóa khác</p>
          </motion.div>
        )}

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16"
        >
          <Card className="border-0 bg-gradient-to-br from-orange-500 via-pink-500 to-purple-600 text-white shadow-2xl overflow-hidden relative">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 3, repeat: Infinity, repeatDelay: 1 }}
            />
            <CardContent className="p-12 text-center relative z-10">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Target className="w-16 h-16 mx-auto mb-6 drop-shadow-lg" />
              </motion.div>
              <h3 className="text-4xl font-bold mb-4 drop-shadow-lg">
                Chưa biết nghề nào phù hợp?
              </h3>
              <p className="text-xl mb-8 opacity-95 max-w-2xl mx-auto">
                Làm bài test năng lực để nhận gợi ý nghề nghiệp phù hợp nhất với bạn!
              </p>
              <Link to={createPageUrl("StudentPortal")}>
                <motion.div
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button className="bg-white text-orange-600 hover:bg-gray-100 px-10 py-7 text-lg rounded-2xl shadow-2xl font-bold">
                    <BookOpen className="w-6 h-6 mr-3" />
                    Làm bài test ngay
                    <ArrowRight className="w-6 h-6 ml-3" />
                  </Button>
                </motion.div>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}