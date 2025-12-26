
import React, { useState, useEffect, useCallback } from "react";
import { User, TournamentParticipant, Tournament, Withdrawal, LiveStream } from "@/entities/all";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Swords, Shield, Star, LogOut, Edit, Award, Radio } from "lucide-react";
import { format, isValid } from "date-fns";
import { Tabs, TabsList, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [tournaments, setTournaments] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [upiId, setUpiId] = useState("");
  const navigate = useNavigate();

  // New state for live stream
  const [myStream, setMyStream] = useState(null);
  const [streamTitle, setStreamTitle] = useState("");
  const [streamUrl, setStreamUrl] = useState("");
  const [streamDescription, setStreamDescription] = useState("");
  const [isLive, setIsLive] = useState(false);
  const [isSavingStream, setIsSavingStream] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const currentUser = await User.me();
      setUser(currentUser);

      // For tournaments, admins see all, regular users see joined
      if (currentUser.is_admin) {
        const allTournaments = await Tournament.list();
        setTournaments(allTournaments);
      } else {
        const participantRecords = await TournamentParticipant.filter({ user_email: currentUser.email });
        const tournamentIds = participantRecords.map((p) => p.tournament_id);
        if (tournamentIds.length > 0) {
          const allTournaments = await Tournament.list(); // Still need all to filter by ID
          const userTournaments = allTournaments.filter((t) => tournamentIds.includes(t.id));
          setTournaments(userTournaments);
        } else {
          setTournaments([]); // No tournaments if no participant records
        }
      }

      // For withdrawals, admins see all, regular users see their own
      if (currentUser.is_admin) {
        const allWithdrawals = await Withdrawal.list("-created_date"); // Fetch all withdrawals, newest first
        setWithdrawals(allWithdrawals);
      } else {
        const userWithdrawals = await Withdrawal.filter({ user_email: currentUser.email }, "-created_date");
        setWithdrawals(userWithdrawals);
      }
      
      // Fetch user's live stream info
      try {
        const streamData = await LiveStream.filter({ user_email: currentUser.email });
        if (streamData.length > 0) {
          setMyStream(streamData[0]);
          setStreamTitle(streamData[0].title);
          setStreamUrl(streamData[0].stream_url);
          setStreamDescription(streamData[0].description || "");
          setIsLive(streamData[0].is_live);
        } else {
          // Reset stream states if no stream found for the user
          setMyStream(null);
          setStreamTitle("");
          setStreamUrl("");
          setStreamDescription("");
          setIsLive(false);
        }
      } catch (streamError) {
        console.log("No existing stream found for user, which is okay.");
        // Reset stream states on error as well
        setMyStream(null);
        setStreamTitle("");
        setStreamUrl("");
        setStreamDescription("");
        setIsLive(false);
      }

    } catch (error) {
      console.error("Failed to load profile:", error);
      navigate(createPageUrl("Register")); // Redirect to login/register if not authenticated
    }
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleWithdraw = async (e) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);

    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }
    if (!user || (user.total_earnings || 0) < amount) {
        alert("Insufficient balance for withdrawal.");
        return;
    }

    try {
      // Create withdrawal record - DON'T deduct from user yet, wait for admin approval
      await Withdrawal.create({
        user_email: user.email,
        amount: amount,
        upi_id: upiId,
        status: "pending"
      });

      alert("Withdrawal request submitted successfully! Your request is pending admin approval.");
      setShowWithdrawModal(false);
      setWithdrawAmount("");
      setUpiId("");
      
      // Refresh profile data
      await loadProfile();
    } catch (error) {
      console.error("Withdrawal error:", error);
      alert("Failed to submit withdrawal request");
    }
  };

  const handleApproveWithdrawal = async (withdrawalId, amount, userEmail) => {
    if (!window.confirm("Are you sure you want to approve this withdrawal? This will deduct the amount from the user's earnings.")) {
      return;
    }
    try {
      // 1. Update withdrawal status to completed
      await Withdrawal.update(withdrawalId, { status: "completed" });

      // 2. Fetch the user and deduct earnings
      const targetUser = await User.filter({ email: userEmail });
      if (targetUser && targetUser.length > 0) {
        const currentUserData = targetUser[0];
        const newEarnings = (currentUserData.total_earnings || 0) - amount;
        await User.update(currentUserData.id, { total_earnings: newEarnings }); 
      } else {
        console.error("User not found for withdrawal approval:", userEmail);
        alert("User not found for withdrawal approval. Withdrawal approved but earnings not deducted.");
      }

      alert("Withdrawal approved and user earnings updated.");
      await loadProfile(); // Refresh data
    } catch (error) {
      console.error("Error approving withdrawal:", error);
      alert("Failed to approve withdrawal.");
    }
  };

  const handleRejectWithdrawal = async (withdrawalId) => {
    if (!window.confirm("Are you sure you want to reject this withdrawal?")) {
      return;
    }
    try {
      await Withdrawal.update(withdrawalId, { status: "rejected" });
      alert("Withdrawal rejected.");
      await loadProfile(); // Refresh data
    } catch (error) {
      console.error("Error rejecting withdrawal:", error);
      alert("Failed to reject withdrawal.");
    }
  };

  const handleUpdateTournamentStatus = async (tournamentId, newStatus) => {
    if (!window.confirm(`Are you sure you want to set this tournament's status to '${newStatus}'?`)) {
      return;
    }
    try {
      await Tournament.update(tournamentId, { status: newStatus });
      alert(`Tournament status updated to '${newStatus}'.`);
      await loadProfile(); // Refresh data
    } catch (error) {
      console.error("Error updating tournament status:", error);
      alert("Failed to update tournament status.");
    }
  };

  const handleLogout = async () => {
    await User.logout();
    navigate(createPageUrl("Home"));
  };

  const handleSaveStream = async (e) => {
    e.preventDefault();
    setIsSavingStream(true);

    if (!streamTitle.trim() || !streamUrl.trim()) {
      alert("Stream Title and YouTube Stream URL cannot be empty.");
      setIsSavingStream(false);
      return;
    }

    try {
      const streamData = {
        user_email: user.email,
        username: user.gaming_username,
        title: streamTitle,
        stream_url: streamUrl,
        description: streamDescription,
        is_live: isLive, // Maintain current live status
      };

      if (myStream && myStream.id) {
        const updatedStream = await LiveStream.update(myStream.id, streamData);
        setMyStream(updatedStream);
      } else {
        const newStream = await LiveStream.create(streamData);
        setMyStream(newStream);
      }
      alert("Stream details saved successfully!");
    } catch (error) {
      console.error("Failed to save stream details:", error);
      alert("Error saving stream details.");
    }
    setIsSavingStream(false);
  };

  const handleToggleLive = async (checked) => {
    setIsLive(checked); // Optimistically set the state

    if (!myStream || !myStream.id || !streamUrl.trim() || !streamTitle.trim()) {
      alert("Please save your stream URL and title before going live.");
      setIsLive(!checked); // Revert UI state
      return;
    }
    
    try {
      const updatedStream = await LiveStream.update(myStream.id, { is_live: checked });
      setMyStream(updatedStream); // Update the local stream object
      alert(checked ? "You are now LIVE!" : "Your stream has ended.");
    } catch (error) {
      console.error("Failed to update live status:", error);
      alert("Error updating live status.");
      setIsLive(!checked); // Revert on error
    }
  };


  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading Profile...</p>
        </div>
      </div>);

  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
          <div className="relative">
            <img src={user.avatar_url || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.gaming_username}`} alt="avatar" className="w-32 h-32 rounded-full neon-border border-4" />
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-bold">{user.gaming_username}</h1>
            <p className="text-purple-400">{user.email}</p>
            <div className="flex justify-center md:justify-start gap-4 mt-4">
              <Button onClick={() => navigate(createPageUrl("Register"))} size="sm" variant="outline" className="bg-zinc-950 px-3 text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border hover:text-accent-foreground h-9 rounded-md border-gray-600 hover:bg-gray-800">
                <Edit className="w-4 h-4 mr-2" /> Edit Profile
              </Button>
              <Button onClick={handleLogout} size="sm" variant="destructive" className="bg-red-800/50 text-red-400 hover:bg-red-800/80">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </Button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-white">Total Winnings</CardTitle>
              <Trophy className="w-6 h-6 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">₹{user.total_earnings?.toLocaleString() || 0}</div>
              <Button
                className="w-full mt-2 bg-green-600 hover:bg-green-700"
                size="sm"
                onClick={() => setShowWithdrawModal(true)}
                disabled={!user.total_earnings || user.total_earnings <= 0}>

                Withdraw
              </Button>
            </CardContent>
          </Card>
           <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-white">K/D Ratio</CardTitle>
              <Swords className="w-6 h-6 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{user.kd_ratio || 'N/A'}</div>
            </CardContent>
          </Card>
           <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-white">Current Rank</CardTitle>
              <Shield className="w-6 h-6 text-cyan-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{user.current_rank || 'Unranked'}</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-white">Level</CardTitle>
              <Award className="w-6 h-6 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{user.level || 'N/A'}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="tournaments" className="w-full">
          <TabsList className="mb-6 bg-white/10 backdrop-blur-lg border border-white/20">
            <TabsTrigger value="tournaments" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">My Tournaments</TabsTrigger>
            <TabsTrigger value="withdrawals" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">Withdrawals</TabsTrigger>
            <TabsTrigger value="stream" className="data-[state=active]:bg-red-600 data-[state=active]:text-white">My Stream</TabsTrigger>
          </TabsList>

          <TabsContent value="tournaments">
            <div>
              <h2 className="sr-only">My Tournaments</h2>
              <div className="space-y-4">
                {tournaments.length > 0 ? tournaments.map((t) =>
                <Link to={createPageUrl(`Tournament?id=${t.id}`)} key={t.id}>
                    <Card className="bg-white/10 backdrop-blur-lg border border-white/20 hover:border-purple-500 transition-colors">
                      <CardContent className="p-4 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-lg text-white">{t.title}</p>
                          <p className="text-sm text-gray-300">{t.date_time && isValid(new Date(t.date_time)) ? format(new Date(t.date_time), "MMM d, yyyy") : "Date TBD"}</p>
                          {(t.status === 'ongoing' || t.status === 'completed') && t.room_password && (
                            <div className="mt-2 text-sm text-purple-300">
                              <p><Star className="inline-block w-4 h-4 mr-1 text-yellow-400" /> Room Password: <span className="font-semibold text-white">{t.room_password}</span></p>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge className={
                            t.status === 'completed' ? 'bg-green-600' :
                            t.status === 'ongoing' ? 'bg-yellow-600' : 'bg-purple-600'
                          }>{t.status}</Badge>
                          {user.is_admin && (
                            <div className="flex flex-col gap-1 mt-2">
                              <Button size="sm" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleUpdateTournamentStatus(t.id, 'ongoing'); }}
                                disabled={t.status === 'ongoing'} className="bg-blue-600 hover:bg-blue-700 h-7 text-xs px-2">Set Ongoing</Button>
                              <Button size="sm" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleUpdateTournamentStatus(t.id, 'completed'); }}
                                disabled={t.status === 'completed'} className="bg-green-600 hover:bg-green-700 h-7 text-xs px-2">Set Completed</Button>
                              <Button size="sm" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleUpdateTournamentStatus(t.id, 'cancelled'); }}
                                disabled={t.status === 'cancelled'} className="bg-red-600 hover:bg-red-700 h-7 text-xs px-2">Cancel</Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ) :
                <div className="text-center py-12 text-gray-400">
                    <Trophy className="w-12 h-12 mx-auto mb-4" />
                    <p>You haven't joined any tournaments yet.</p>
                    <Link to={createPageUrl("Tournaments")} className="mt-4 inline-block">
                      <Button variant="outline" className="text-purple-400 border-purple-400 hover:bg-purple-900/50 hover:text-purple-300">
                        Browse Tournaments
                      </Button>
                    </Link>
                  </div>
                }
              </div>
            </div>
          </TabsContent>

          <TabsContent value="withdrawals">
            <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Withdrawal History</CardTitle>
              </CardHeader>
              <CardContent>
                {withdrawals.length > 0 ?
                <div className="space-y-4">
                    {withdrawals.map((w) =>
                  <div key={w.id} className="flex justify-between items-center p-4 bg-white/5 rounded-lg">
                        <div>
                          <p className="font-semibold text-white">₹{w.amount}</p>
                          <p className="text-sm text-gray-300">{isValid(new Date(w.created_date)) ? format(new Date(w.created_date), "MMM d, yyyy") : "Date TBD"}</p>
                          {w.upi_id && <p className="text-xs text-gray-400">UPI: {w.upi_id}</p>}
                          {user.is_admin && <p className="text-xs text-blue-300">User: {w.user_email}</p>} {/* Display user email for admin */}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge className={
                            w.status === 'completed' ? 'bg-green-600' :
                            w.status === 'pending' ? 'bg-yellow-600' : 'bg-red-600'
                          }>
                            {w.status}
                          </Badge>
                          {user.is_admin && w.status === 'pending' && (
                            <div className="flex gap-1 mt-2">
                              <Button size="sm" onClick={() => handleApproveWithdrawal(w.id, w.amount, w.user_email)} className="bg-green-600 hover:bg-green-700 h-7 text-xs px-2">Approve</Button>
                              <Button size="sm" onClick={() => handleRejectWithdrawal(w.id)} className="bg-red-600 hover:bg-red-700 h-7 text-xs px-2">Reject</Button>
                            </div>
                          )}
                        </div>
                      </div>
                  )}
                  </div> :

                <p className="text-gray-400 text-center py-8">No withdrawals yet.</p>
                }
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="stream">
            <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Manage Your Live Stream</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveStream} className="space-y-6">
                  <div>
                    <Label htmlFor="streamTitle" className="text-white">Stream Title</Label>
                    <Input
                      id="streamTitle"
                      value={streamTitle}
                      onChange={(e) => setStreamTitle(e.target.value)}
                      placeholder="My Awesome Gameplay"
                      className="bg-white/10 border-white/20 text-white"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="streamDescription" className="text-white">Stream Description</Label>
                    <Textarea
                      id="streamDescription"
                      value={streamDescription}
                      onChange={(e) => setStreamDescription(e.target.value)}
                      placeholder="Tell us about your stream..."
                      className="bg-white/10 border-white/20 text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="streamUrl" className="text-white">YouTube Stream URL</Label>
                    <Input
                      id="streamUrl"
                      value={streamUrl}
                      onChange={(e) => setStreamUrl(e.target.value)}
                      placeholder="e.g., https://www.youtube.com/watch?v=..."
                      className="bg-white/10 border-white/20 text-white"
                      required
                    />
                    <p className="text-xs text-gray-400 mt-1">Paste the full URL of your YouTube video or live stream.</p>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-black/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Radio className={`w-6 h-6 ${isLive ? 'text-red-500 animate-pulse' : 'text-gray-500'}`} />
                      <div>
                        <Label htmlFor="go-live-switch" className="text-lg font-bold">Go Live</Label>
                        <p className="text-sm text-gray-400">Make your stream visible to everyone.</p>
                      </div>
                    </div>
                    <Switch
                      id="go-live-switch"
                      checked={isLive}
                      onCheckedChange={handleToggleLive}
                      disabled={isSavingStream || !streamTitle.trim() || !streamUrl.trim()} // Disable if stream details are not set or saving
                    />
                  </div>
                   <Button type="submit" disabled={isSavingStream} className="w-full bg-gradient-to-r from-purple-600 to-cyan-600">
                    {isSavingStream ? "Saving..." : "Save Stream Details"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Withdrawal Modal */}
        {showWithdrawModal &&
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="bg-white/10 backdrop-blur-lg border border-white/20 w-full max-w-md">
              <CardHeader>
                <CardTitle className="text-white">Withdraw Earnings</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleWithdraw} className="space-y-4">
                  <div>
                    <Label htmlFor="amount" className="text-white">Amount</Label>
                    <Input
                    id="amount"
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    max={user.total_earnings || 0}
                    className="bg-white/10 border-white/20 text-white"
                    required />

                  </div>
                  <div>
                    <Label htmlFor="upi" className="text-white">UPI ID</Label>
                    <Input
                    id="upi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="bg-white/10 border-white/20 text-white"
                    placeholder="example@paytm"
                    required />

                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                      Submit Request
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setShowWithdrawModal(false)} className="border-gray-600 hover:bg-gray-800 text-white">
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        }
      </div>
    </div>);

}
