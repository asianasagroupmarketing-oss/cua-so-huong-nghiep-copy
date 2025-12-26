import React, { useState } from "react";
import { User } from "@/entities/User";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function AdminLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    setLoading(true);
    try {
      await User.loginWithRedirect(createPageUrl("Admin"));
    } catch (error) {
      setError("Login failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <Shield className="h-16 w-16 text-blue-400" />
              <div className="absolute inset-0 bg-blue-400 blur-lg opacity-30"></div>
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-white">
            Admin Login
          </CardTitle>
          <p className="text-gray-300 mt-2">
            Secure access to tournament management
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive" className="bg-red-500/20 border-red-500/50">
              <AlertDescription className="text-red-200">{error}</AlertDescription>
            </Alert>
          )}

          <div className="text-center">
            <Button
              onClick={handleLogin}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 rounded-lg transition-all duration-300"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Authenticating...
                </div>
              ) : (
                <>
                  <Lock className="mr-2 h-4 w-4" />
                  Login as Admin
                </>
              )}
            </Button>
          </div>

          <div className="border-t border-white/20 pt-6">
            <div className="text-center text-sm text-gray-400">
              <p>Only authorized administrators can access this area</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}