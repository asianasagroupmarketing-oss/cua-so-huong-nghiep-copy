import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  MapPin, 
  School as SchoolIcon,
  Save,
  CheckCircle,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";

export default function UserProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [profileData, setProfileData] = useState({
    full_name: "",
    phone: "",
    grade: "",
    class_name: "",
    school_id: "",
    province: "",
    parent_phone: "",
    parent_email: ""
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      // Load schools
      const schoolsData = await base44.entities.School.list();
      setSchools(schoolsData);
      
      // Populate form with existing data
      setProfileData({
        full_name: currentUser.full_name || "",
        phone: currentUser.phone || "",
        grade: currentUser.grade || "",
        class_name: currentUser.class_name || "",
        school_id: currentUser.school_id || "",
        province: currentUser.province || "",
        parent_phone: currentUser.parent_phone || "",
        parent_email: currentUser.parent_email || ""
      });
      
    } catch (error) {
      console.error("Error loading profile:", error);
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({
        ...profileData,
        profile_completed: true
      });
      
      setSuccess(true);
      setTimeout(() => {
        navigate(createPageUrl("StudentPortal"));
      }, 2000);
      
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Lỗi khi lưu hồ sơ: " + error.message);
    }
    setSaving(false);
  };

  const isFormComplete = () => {
    return profileData.full_name && 
           profileData.phone && 
           profileData.grade && 
           profileData.school_id && 
           profileData.province;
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
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-xl">
              {user?.full_name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Hồ sơ cá nhân</h1>
              <p className="text-gray-600">Hoàn thành thông tin để sử dụng đầy đủ tính năng</p>
            </div>
          </div>
        </motion.div>

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Alert className="mb-6 border-green-500 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Hồ sơ đã được lưu thành công! Đang chuyển hướng...
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="w-6 h-6 text-blue-600" />
                Thông tin cá nhân
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Email (readonly) */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4 text-gray-500" />
                  Email
                </Label>
                <Input value={user?.email} disabled className="bg-gray-50" />
              </div>

              {/* Full Name */}
              <div>
                <Label className="mb-2 block">
                  Họ và tên <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={profileData.full_name}
                  onChange={(e) => setProfileData({...profileData, full_name: e.target.value})}
                  placeholder="Nguyễn Văn A"
                />
              </div>

              {/* Phone */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Phone className="w-4 h-4 text-gray-500" />
                  Số điện thoại <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={profileData.phone}
                  onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                  placeholder="0912345678"
                  type="tel"
                />
              </div>

              {/* Grade & Class */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="mb-2 block">
                    Khối lớp <span className="text-red-500">*</span>
                  </Label>
                  <Select value={profileData.grade} onValueChange={(value) => setProfileData({...profileData, grade: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn khối" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="8">Lớp 8</SelectItem>
                      <SelectItem value="9">Lớp 9</SelectItem>
                      <SelectItem value="10">Lớp 10</SelectItem>
                      <SelectItem value="11">Lớp 11</SelectItem>
                      <SelectItem value="12">Lớp 12</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="mb-2 block">Lớp</Label>
                  <Input
                    value={profileData.class_name}
                    onChange={(e) => setProfileData({...profileData, class_name: e.target.value})}
                    placeholder="VD: 12A1"
                  />
                </div>
              </div>

              {/* Province */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  Tỉnh/Thành phố <span className="text-red-500">*</span>
                </Label>
                <Select value={profileData.province} onValueChange={(value) => setProfileData({...profileData, province: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn tỉnh/thành" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Hà Nội">Hà Nội</SelectItem>
                    <SelectItem value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</SelectItem>
                    <SelectItem value="Đà Nẵng">Đà Nẵng</SelectItem>
                    <SelectItem value="Hải Phòng">Hải Phòng</SelectItem>
                    <SelectItem value="Cần Thơ">Cần Thơ</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* School */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <SchoolIcon className="w-4 h-4 text-gray-500" />
                  Trường học <span className="text-red-500">*</span>
                </Label>
                <Select value={profileData.school_id} onValueChange={(value) => setProfileData({...profileData, school_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn trường" />
                  </SelectTrigger>
                  <SelectContent>
                    {schools.map(school => (
                      <SelectItem key={school.id} value={school.id}>
                        {school.school_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Parent Info */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Thông tin phụ huynh</h3>
                <div className="space-y-4">
                  <div>
                    <Label className="mb-2 block">Email phụ huynh</Label>
                    <Input
                      value={profileData.parent_email}
                      onChange={(e) => setProfileData({...profileData, parent_email: e.target.value})}
                      placeholder="email@phuHuynh.com"
                      type="email"
                    />
                  </div>
                  <div>
                    <Label className="mb-2 block">SĐT phụ huynh</Label>
                    <Input
                      value={profileData.parent_phone}
                      onChange={(e) => setProfileData({...profileData, parent_phone: e.target.value})}
                      placeholder="0912345678"
                      type="tel"
                    />
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex gap-3 pt-6">
                <Button
                  variant="outline"
                  onClick={() => navigate(createPageUrl("StudentPortal"))}
                  className="flex-1"
                >
                  Hủy
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!isFormComplete() || saving}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Đang lưu...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Lưu hồ sơ
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}