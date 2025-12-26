
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  BookOpen, 
  Filter,
  Target,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";

export default function SubjectCombinations() {
  const [combinations, setCombinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [user, setUser] = useState(null);

  // Helper function to create page URLs.
  // This is a placeholder. In a real application, you would typically use
  // a routing library (like React Router's `useNavigate` hook) or a more
  // sophisticated global URL utility.
  const createPageUrl = (pageName) => {
    switch (pageName) {
      case "StudentPortal":
        return "/student-portal"; // Example path for the student portal
      // Add other page mappings as necessary
      default:
        return "/"; // Default fallback
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const currentUser = await base44.auth.me().catch(() => null);
      setUser(currentUser);
      
      const combData = await base44.entities.SubjectCombination.list();
      setCombinations(combData);
    } catch (error) {
      console.error("Error loading combinations:", error);
    }
    setLoading(false);
  };

  const filteredCombinations = combinations.filter(comb => {
    const matchesSearch = 
      comb.combination_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comb.combination_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comb.subjects?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesGroup = selectedGroup === "all" || comb.group === selectedGroup;
    
    return matchesSearch && matchesGroup;
  });

  const groupedCombinations = {
    "A": filteredCombinations.filter(c => c.group === "A"),
    "B": filteredCombinations.filter(c => c.group === "B"),
    "C": filteredCombinations.filter(c => c.group === "C"),
    "D": filteredCombinations.filter(c => c.group === "D"),
    "Năng khiếu": filteredCombinations.filter(c => c.group === "Năng khiếu")
  };

  const getGroupColor = (group) => {
    const colors = {
      "A": "from-blue-600 to-cyan-600",
      "B": "from-green-600 to-emerald-600",
      "C": "from-purple-600 to-pink-600",
      "D": "from-orange-600 to-red-600",
      "Năng khiếu": "from-yellow-600 to-amber-600"
    };
    return colors[group] || "from-gray-600 to-gray-700";
  };

  const getGroupIcon = (group) => {
    switch(group) {
      case "A": return "🔬";
      case "B": return "🧬";
      case "C": return "📚";
      case "D": return "🌍";
      case "Năng khiếu": return "🎨";
      default: return "📖";
    }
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
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-10 h-10 text-blue-600" />
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Tổ Hợp Môn Xét Tuyển</h1>
              <p className="text-gray-600">Tìm hiểu thông tin chi tiết về các tổ hợp môn xét tuyển đại học</p>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid md:grid-cols-5 gap-4 mb-8">
          {Object.entries(groupedCombinations).map(([group, combs], idx) => (
            <motion.div
              key={group}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="border-2 border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setSelectedGroup(selectedGroup === group ? "all" : group)}>
                <CardContent className="p-4 text-center">
                  <div className="text-3xl mb-2">{getGroupIcon(group)}</div>
                  <div className="text-2xl font-bold text-gray-900">{combs.length}</div>
                  <div className="text-sm text-gray-600">Khối {group}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Search & Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                Tìm kiếm & Lọc
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Tìm mã, tên môn...
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Nhập mã hoặc tên môn học..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  <Filter className="w-4 h-4 inline mr-1" />
                  Lọc theo khối
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => setSelectedGroup("all")}
                    variant={selectedGroup === "all" ? "default" : "outline"}
                    className={selectedGroup === "all" ? "bg-blue-600" : ""}
                  >
                    Tất cả ({combinations.length})
                  </Button>
                  {Object.keys(groupedCombinations).map(group => (
                    <Button
                      key={group}
                      onClick={() => setSelectedGroup(group)}
                      variant={selectedGroup === group ? "default" : "outline"}
                      className={selectedGroup === group ? `bg-gradient-to-r ${getGroupColor(group)}` : ""}
                    >
                      {getGroupIcon(group)} Khối {group} ({groupedCombinations[group].length})
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedGroup === "all" 
                  ? `Tất cả các khối (${filteredCombinations.length} tổ hợp)`
                  : `Khối ${selectedGroup} (${filteredCombinations.length} tổ hợp)`}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Mã tổ hợp</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Các môn thành phần</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Khối</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Ngành liên quan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCombinations.map((comb, idx) => (
                      <motion.tr
                        key={comb.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.02 }}
                        className="border-b border-gray-100 hover:bg-blue-50 transition-colors"
                      >
                        <td className="py-4 px-4">
                          <Badge className={`bg-gradient-to-r ${getGroupColor(comb.group)} text-white font-bold`}>
                            {comb.combination_code}
                          </Badge>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex flex-wrap gap-2">
                            {comb.subjects?.map((subject, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {subject}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-2xl">{getGroupIcon(comb.group)}</span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex flex-wrap gap-1">
                            {comb.related_majors?.slice(0, 3).map((major, i) => (
                              <span key={i} className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                                {major}
                              </span>
                            ))}
                            {comb.related_majors?.length > 3 && (
                              <span className="text-xs text-gray-500">+{comb.related_majors.length - 3}</span>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>

                {filteredCombinations.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Search className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <p>Không tìm thấy tổ hợp môn nào phù hợp.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* CTA for students */}
        {user?.user_role === 'student' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8"
          >
            <Card className="border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
              <CardContent className="p-8 text-center">
                <Sparkles className="w-12 h-12 mx-auto mb-4 text-purple-600" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Chưa biết chọn tổ hợp nào?
                </h3>
                <p className="text-gray-600 mb-4">
                  Làm bài test năng lực để nhận gợi ý tổ hợp môn phù hợp nhất với bạn!
                </p>
                <Button 
                  onClick={() => window.location.href = createPageUrl("StudentPortal")}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <Target className="w-4 h-4 mr-2" />
                  Làm bài test ngay
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
