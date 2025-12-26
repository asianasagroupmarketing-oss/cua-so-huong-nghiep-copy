import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  Search, 
  MapPin,
  Globe,
  Phone,
  Mail,
  Star,
  Users,
  BookOpen
} from "lucide-react";
import { motion } from "framer-motion";

export default function UniversitiesExplore() {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedType, setSelectedType] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const universitiesData = await base44.entities.University.list();
      setUniversities(universitiesData);
    } catch (error) {
      console.error("Error loading universities:", error);
    }
    setLoading(false);
  };

  const filteredUniversities = universities.filter(uni => {
    const matchesSearch = 
      uni.university_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      uni.province?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRegion = selectedRegion === "all" || uni.region === selectedRegion;
    const matchesType = selectedType === "all" || uni.institution_type === selectedType;
    
    return matchesSearch && matchesRegion && matchesType;
  });

  const typeLabels = {
    university: 'Đại học',
    college: 'Cao đẳng',
    vocational: 'Trung cấp nghề',
    continuing_education: 'Giáo dục thường xuyên'
  };

  const regionLabels = {
    north: '🔵 Miền Bắc',
    central: '🟡 Miền Trung',
    south: '🔴 Miền Nam'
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
            <Building2 className="w-10 h-10 text-cyan-600" />
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Khám Phá Trường Đại Học</h1>
              <p className="text-gray-600">Tìm hiểu thông tin các trường đại học, cao đẳng trên toàn quốc</p>
            </div>
          </div>
        </motion.div>

        {/* Search & Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  <Search className="w-4 h-4 inline mr-1" />
                  Tìm kiếm trường
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Nhập tên trường hoặc tỉnh/thành phố..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Loại hình</label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => setSelectedType("all")}
                    variant={selectedType === "all" ? "default" : "outline"}
                    size="sm"
                    className={selectedType === "all" ? "bg-cyan-600" : ""}
                  >
                    Tất cả
                  </Button>
                  {Object.entries(typeLabels).map(([type, label]) => (
                    <Button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      variant={selectedType === type ? "default" : "outline"}
                      size="sm"
                      className={selectedType === type ? "bg-cyan-600" : ""}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Khu vực</label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => setSelectedRegion("all")}
                    variant={selectedRegion === "all" ? "default" : "outline"}
                    size="sm"
                  >
                    Tất cả
                  </Button>
                  {Object.entries(regionLabels).map(([region, label]) => (
                    <Button
                      key={region}
                      onClick={() => setSelectedRegion(region)}
                      variant={selectedRegion === region ? "default" : "outline"}
                      size="sm"
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Count */}
        <div className="mb-4 text-gray-600">
          Tìm thấy <strong>{filteredUniversities.length}</strong> trường
        </div>

        {/* Universities List */}
        <div className="space-y-4">
          {filteredUniversities.map((uni, index) => (
            <motion.div
              key={uni.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="border-2 border-gray-200 hover:border-cyan-300 hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-100 to-blue-100 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-8 h-8 text-cyan-600" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-1">{uni.university_name}</h3>
                          <div className="flex flex-wrap gap-2">
                            <Badge className="bg-cyan-600">{typeLabels[uni.institution_type]}</Badge>
                            <Badge variant="outline">{uni.ownership_type}</Badge>
                            {uni.ranking_national && (
                              <Badge className="bg-yellow-600">
                                <Star className="w-3 h-3 mr-1" />
                                Top {uni.ranking_national}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {uni.description && (
                        <p className="text-gray-600 mb-4 line-clamp-2">{uni.description}</p>
                      )}
                      
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-gray-700">
                          <MapPin className="w-4 h-4 text-gray-500" />
                          <span>{uni.province}</span>
                        </div>
                        
                        {uni.website && (
                          <a href={uni.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 hover:text-blue-800">
                            <Globe className="w-4 h-4" />
                            <span>Website</span>
                          </a>
                        )}
                        
                        {uni.phone && (
                          <div className="flex items-center gap-2 text-gray-700">
                            <Phone className="w-4 h-4 text-gray-500" />
                            <span>{uni.phone}</span>
                          </div>
                        )}
                        
                        {uni.email && (
                          <div className="flex items-center gap-2 text-gray-700">
                            <Mail className="w-4 h-4 text-gray-500" />
                            <span>{uni.email}</span>
                          </div>
                        )}
                      </div>

                      {uni.total_students && (
                        <div className="mt-3 flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {uni.total_students.toLocaleString()} sinh viên
                          </span>
                          {uni.total_faculties && (
                            <span className="flex items-center gap-1">
                              <BookOpen className="w-4 h-4" />
                              {uni.total_faculties} khoa/ngành
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredUniversities.length === 0 && (
          <div className="text-center py-20">
            <Building2 className="w-20 h-20 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500 text-lg">Không tìm thấy trường nào</p>
          </div>
        )}
      </div>
    </div>
  );
}