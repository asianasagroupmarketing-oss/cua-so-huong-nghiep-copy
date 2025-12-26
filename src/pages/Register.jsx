import React, { useState, useEffect } from "react";
import { User } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Gamepad2, User as UserIcon, AlertCircle, CheckCircle, LogIn } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [formData, setFormData] = useState({
    gaming_username: "",
    free_fire_uid: "",
    mobile_number: "",
    kd_ratio: "",
    level: "",
    current_rank: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const ranks = [
    "Bronze", "Silver", "Gold", "Platinum", 
    "Diamond", "Heroic", "Grand Master"
  ];

  useEffect(() => {
    checkAuthAndLoadData();
  }, []);

  const checkAuthAndLoadData = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      // Pre-fill form with existing user data
      if (currentUser) {
        setFormData({
          gaming_username: currentUser.gaming_username || "",
          free_fire_uid: currentUser.free_fire_uid || "",
          mobile_number: currentUser.mobile_number || "",
          kd_ratio: currentUser.kd_ratio?.toString() || "",
          level: currentUser.level?.toString() || "",
          current_rank: currentUser.current_rank || ""
        });
      }
    } catch (error) {
      // User not authenticated
      setUser(null);
    }
    setCheckingAuth(false);
  };

  const handleLogin = async () => {
    setLoading(true);
    try {
      await User.loginWithRedirect(window.location.href);
    } catch (error) {
      console.error("Login error:", error);
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Update user with gaming data
      await User.updateMyUserData({
        gaming_username: formData.gaming_username,
        free_fire_uid: formData.free_fire_uid,
        mobile_number: formData.mobile_number,
        kd_ratio: parseFloat(formData.kd_ratio) || 0,
        level: parseInt(formData.level) || 0,
        current_rank: formData.current_rank
      });
      
      setSuccess("Profile updated successfully!");
      setTimeout(() => {
        navigate(createPageUrl("Home"));
      }, 2000);
    } catch (error) {
      setError("Error updating profile. Please try again.");
      console.error("Registration error:", error);
    }
    
    setLoading(false);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <Card className="w-full max-w-md bg-gray-900 border-gray-800">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Gamepad2 className="h-12 w-12 text-purple-500" />
                <div className="absolute inset-0 bg-purple-500 blur-lg opacity-30"></div>
              </div>
            </div>
            <CardTitle className="text-2xl font-bold gaming-gradient">
              Join Free Fire Arena
            </CardTitle>
            <p className="text-gray-400 mt-2">
              Login to create your gaming profile and join tournaments
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="text-center">
              <Button
                onClick={handleLogin}
                className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold py-3 rounded-lg transition-all duration-300 glow-purple"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Logging in...
                  </div>
                ) : (
                  <>
                    <LogIn className="mr-2 h-4 w-4" />
                    Login with Google
                  </>
                )}
              </Button>
            </div>

            <div className="border-t border-gray-800 pt-6">
              <div className="text-center text-sm text-gray-500">
                <p>Secure authentication powered by Google</p>
                <p className="mt-2">Create your gaming profile after login</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md bg-gray-900 border-gray-800">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <Gamepad2 className="h-12 w-12 text-purple-500" />
              <div className="absolute inset-0 bg-purple-500 blur-lg opacity-30"></div>
            </div>
          </div>
          <CardTitle className="text-2xl font-bold gaming-gradient">
            {formData.gaming_username ? 'Update Gaming Profile' : 'Create Gaming Profile'}
          </CardTitle>
          <p className="text-gray-400 mt-2">
            Set up your Free Fire profile to join tournaments
          </p>
        </CardHeader>

        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mb-6 border-green-500 bg-green-500/10">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <AlertDescription className="text-green-400">
                {success}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="gaming_username" className="text-white">
                Gaming Username *
              </Label>
              <Input
                id="gaming_username"
                type="text"
                value={formData.gaming_username}
                onChange={(e) => handleInputChange("gaming_username", e.target.value)}
                className="mt-1 bg-gray-800 border-gray-700 text-white"
                placeholder="Your gaming username"
                required
              />
            </div>

            <div>
              <Label htmlFor="free_fire_uid" className="text-white">
                Free Fire UID *
              </Label>
              <Input
                id="free_fire_uid"
                type="text"
                value={formData.free_fire_uid}
                onChange={(e) => handleInputChange("free_fire_uid", e.target.value)}
                className="mt-1 bg-gray-800 border-gray-700 text-white"
                placeholder="Your Free Fire UID"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Find your UID in Free Fire profile settings
              </p>
            </div>

            <div>
              <Label htmlFor="mobile_number" className="text-white">
                Mobile Number *
              </Label>
              <Input
                id="mobile_number"
                type="tel"
                value={formData.mobile_number}
                onChange={(e) => handleInputChange("mobile_number", e.target.value)}
                className="mt-1 bg-gray-800 border-gray-700 text-white"
                placeholder="+91 XXXXX XXXXX"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Required for WhatsApp tournament groups
              </p>
            </div>
            
            <div>
              <Label htmlFor="level" className="text-white">
                Level *
              </Label>
              <Input
                id="level"
                type="number"
                value={formData.level}
                onChange={(e) => handleInputChange("level", e.target.value)}
                className="mt-1 bg-gray-800 border-gray-700 text-white"
                placeholder="Your in-game level"
                required
              />
            </div>

            <div>
              <Label htmlFor="kd_ratio" className="text-white">
                K/D Ratio
              </Label>
              <Input
                id="kd_ratio"
                type="number"
                step="0.01"
                value={formData.kd_ratio}
                onChange={(e) => handleInputChange("kd_ratio", e.target.value)}
                className="mt-1 bg-gray-800 border-gray-700 text-white"
                placeholder="e.g., 2.45"
              />
            </div>

            <div>
              <Label htmlFor="current_rank" className="text-white">
                Current Rank
              </Label>
              <Select 
                value={formData.current_rank} 
                onValueChange={(value) => handleInputChange("current_rank", value)}
              >
                <SelectTrigger className="mt-1 bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Select your current rank" />
                </SelectTrigger>
                <SelectContent>
                  {ranks.map((rank) => (
                    <SelectItem key={rank} value={rank}>
                      {rank}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold py-3 rounded-lg transition-all duration-300 glow-purple"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Updating profile...
                </div>
              ) : (
                <>
                  <UserIcon className="mr-2 h-4 w-4" />
                  {formData.gaming_username ? 'Update Profile' : 'Create Profile'}
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to={createPageUrl("Home")}
              className="text-purple-400 hover:text-purple-300 transition-colors duration-300"
            >
              Back to Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}