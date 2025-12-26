
import React, { useState, useEffect } from "react";
import { User, Tournament, TournamentParticipant } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Plus, List, Upload, Image, Users, IndianRupee, Eye, UserCheck, Shield, AlertTriangle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { UploadFile } from "@/integrations/Core";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import AdminWithdrawals from "@/components/admin/AdminWithdrawals";

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState([]);
  const [users, setUsers] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    stream_description: "",
    date_time: "",
    prize_pool: 0,
    entry_fee: 0,
    max_participants: 0,
    rules: "",
    mode: "squad",
    telegram_channel_link: "https://t.me/freeFireT20",
    banner_image: "",
    room_id: "",
    room_password: ""
  });

  useEffect(() => {
    const checkAdminAndLoadData = async () => {
      try {
        const currentUser = await User.me();
        if (currentUser.role !== 'admin') {
          navigate(createPageUrl("AdminLogin"));
          return;
        }
        setUser(currentUser);
        const allTournaments = await Tournament.list("-created_date");
        setTournaments(allTournaments);
        
        const allUsers = await User.list("-created_date");
        setUsers(allUsers);
        
        const allParticipants = await TournamentParticipant.list("-created_date");
        setParticipants(allParticipants);
        
      } catch (error) {
        console.error("Error checking admin or loading data:", error);
        navigate(createPageUrl("AdminLogin"));
      }
      setLoading(false);
    };
    
    checkAdminAndLoadData();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { id, value, type } = e.target;
    setFormData(prev => ({ ...prev, [id]: type === 'number' ? parseFloat(value) : value }));
  };

  const handleSelectChange = (value) => {
    setFormData(prev => ({ ...prev, mode: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      setFormData(prev => ({ ...prev, banner_image: file_url }));
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to upload image");
    }
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await Tournament.create({ ...formData, status: "upcoming" });
      alert("Tournament created successfully!");
      setFormData({
        title: "", description: "", stream_description: "", date_time: "", prize_pool: 0,
        entry_fee: 0, max_participants: 0, rules: "", mode: "squad",
        telegram_channel_link: "https://t.me/freeFireT20", banner_image: "",
        room_id: "", room_password: ""
      });
      const allTournaments = await Tournament.list("-created_date");
      setTournaments(allTournaments);
    } catch (error) {
      console.error("Error creating tournament:", error);
      alert("Failed to create tournament.");
    }
  };

  const handleApprovePayment = async (participantId) => {
    try {
      await TournamentParticipant.update(participantId, { payment_status: 'completed' });
      alert("Payment approved!");
      const allParticipants = await TournamentParticipant.list("-created_date");
      setParticipants(allParticipants);
    } catch (error) {
      console.error("Error approving payment:", error);
      alert("Failed to approve payment");
    }
  };

  const handleRejectPayment = async (participantId) => {
    try {
      await TournamentParticipant.update(participantId, { payment_status: 'rejected' });
      alert("Payment rejected!");
      const allParticipants = await TournamentParticipant.list("-created_date");
      setParticipants(allParticipants);
    } catch (error) {
      console.error("Error rejecting payment:", error);
      alert("Failed to reject payment");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
      <div className="text-white text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
        <p>Checking permissions...</p>
      </div>
    </div>
  );
  
  if (!user) return null;

  const pendingPayments = participants.filter(p => p.payment_status === 'pending_verification');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Admin Panel
        </h1>
        
        <Tabs defaultValue="manage" className="w-full">
            <div className="overflow-x-auto pb-2 mb-6"> {/* Added div for overflow-x-auto */}
                <TabsList className="bg-white/10 backdrop-blur-lg text-white border border-white/20">
                    <TabsTrigger value="manage" className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                      <List/> Manage Tournaments
                    </TabsTrigger>
                    <TabsTrigger value="create" className="gap-2 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                      <Plus/> Create Tournament
                    </TabsTrigger>
                    <TabsTrigger value="users" className="gap-2 data-[state=active]:bg-cyan-600 data-[state=active]:text-white">
                      <Users/> User Management
                    </TabsTrigger>
                    <TabsTrigger value="payments" className="gap-2 data-[state=active]:bg-orange-600 data-[state=active]:text-white">
                      <Eye/> Payment Verification
                    </TabsTrigger>
                    <TabsTrigger value="withdrawals" className="gap-2 data-[state=active]:bg-green-600 data-[state=active]:text-white">
                      <IndianRupee/> Manage Withdrawals
                    </TabsTrigger>
                </TabsList>
            </div>
            
            <TabsContent value="manage">
                <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                    <CardHeader>
                      <CardTitle className="text-white">Existing Tournaments</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {tournaments.length > 0 ? (
                            tournaments.map(t => (
                                <Link to={createPageUrl(`AdminTournamentDetails?id=${t.id}`)} key={t.id}>
                                    <div className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors flex justify-between items-center border border-white/10">
                                        <span className="font-semibold text-white">{t.title}</span>
                                        <div className="flex items-center gap-2">
                                          <Badge variant="outline">{t.mode}</Badge>
                                          <span className="text-sm text-blue-300">{t.status.charAt(0).toUpperCase() + t.status.slice(1)}</span>
                                        </div>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <p className="text-gray-300 text-center py-4">No tournaments found. Create one!</p>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>
            
            <TabsContent value="users">
                <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                    <CardHeader>
                      <CardTitle className="text-white">User Management</CardTitle>
                      <Alert className="mt-4 border-orange-500/50 bg-orange-900/20">
                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                        <AlertDescription className="text-orange-200">
                          <strong>Premium Feature:</strong> Role management (making users admin) requires a paid subscription. 
                          Please upgrade your plan to enable admin role assignment functionality.
                        </AlertDescription>
                      </Alert>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto"> {/* Added div for overflow-x-auto */}
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-white/20">
                                        <TableHead className="text-white">Username</TableHead>
                                        <TableHead className="text-white">Email</TableHead>
                                        <TableHead className="text-white">Role</TableHead>
                                        <TableHead className="text-white">Level</TableHead>
                                        <TableHead className="text-right text-white">Actions</TableHead>
                                    </TableRow>
                                </TableHeader> {/* Corrected closing tag from >/TableHeader> to </TableHeader> */}
                                <TableBody>
                                    {users.map((u) => (
                                        <TableRow key={u.id} className="border-white/10">
                                            <TableCell className="font-medium text-white">{u.gaming_username || 'Not set'}</TableCell>
                                            <TableCell className="text-gray-300">{u.email}</TableCell>
                                            <TableCell>
                                                <Badge className={u.role === 'admin' ? 'bg-purple-600' : 'bg-blue-600'}>
                                                    {u.role || 'user'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-gray-300">{u.level || 'N/A'}</TableCell>
                                            <TableCell className="text-right">
                                                <Button size="sm" variant="outline" onClick={() => { setSelectedUser(u); setShowUserModal(true); }}>
                                                    <Eye className="w-4 h-4" /> <span className="hidden sm:inline ml-2">View Details</span>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="payments">
                <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                    <CardHeader>
                      <CardTitle className="text-white">Payment Verification ({pendingPayments.length} pending)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {pendingPayments.length === 0 ? (
                            <p className="text-gray-300 text-center py-8">No pending payments to verify.</p>
                        ) : (
                            <div className="overflow-x-auto"> {/* Added div for overflow-x-auto */}
                                <Table>
                                    <TableHeader>
                                        <TableRow className="border-white/20">
                                            <TableHead className="text-white">User</TableHead>
                                            <TableHead className="text-white">Tournament</TableHead>
                                            <TableHead className="text-white">UTR</TableHead>
                                            <TableHead className="text-white">Screenshot</TableHead>
                                            <TableHead className="text-right text-white">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {pendingPayments.map((p) => {
                                            const tournament = tournaments.find(t => t.id === p.tournament_id);
                                            return (
                                                <TableRow key={p.id} className="border-white/10">
                                                    <TableCell className="font-medium text-white">{p.username}</TableCell>
                                                    <TableCell className="text-gray-300">{tournament?.title || 'Unknown'}</TableCell>
                                                    <TableCell className="text-yellow-400">{p.utr_number}</TableCell>
                                                    <TableCell>
                                                        {p.payment_screenshot && (
                                                            <Button size="sm" variant="outline" onClick={() => { setSelectedParticipant(p); setShowPaymentModal(true); }}>
                                                                <Eye className="w-4 h-4" /> <span className="hidden sm:inline ml-2">View</span>
                                                            </Button>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex flex-col sm:flex-row gap-2 justify-end">
                                                            <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleApprovePayment(p.id)}>
                                                                <UserCheck className="w-4 h-4 sm:mr-1" /> <span className="hidden sm:inline">Approve</span>
                                                            </Button>
                                                            <Button size="sm" variant="destructive" onClick={() => handleRejectPayment(p.id)}>
                                                                <Shield className="w-4 h-4 sm:mr-1" /> <span className="hidden sm:inline">Reject</span>
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>
            
            <TabsContent value="create">
                <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                  <CardHeader>
                    <CardTitle className="text-white">Create New Tournament</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="title" className="text-white">Title</Label>
                          <Input 
                            id="title" 
                            value={formData.title} 
                            onChange={handleInputChange} 
                            className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                            placeholder="Tournament Name"
                          />
                        </div>
                        <div>
                            <Label htmlFor="mode" className="text-white">Tournament Mode</Label>
                            <Select value={formData.mode} onValueChange={handleSelectChange}>
                                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                                    <SelectValue placeholder="Select mode" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="solo">Solo</SelectItem>
                                    <SelectItem value="duo">Duo</SelectItem>
                                    <SelectItem value="squad">Squad</SelectItem>
                                    <SelectItem value="1vs1">1 vs 1</SelectItem>
                                    <SelectItem value="1vs4">1 vs 4</SelectItem>
                                    <SelectItem value="clash_squad">Clash Squad</SelectItem>
                                    <SelectItem value="battle_royale">Battle Royale</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                          <Label htmlFor="date_time" className="text-white">Date & Time</Label>
                          <Input 
                            id="date_time" 
                            type="datetime-local" 
                            value={formData.date_time} 
                            onChange={handleInputChange} 
                            className="bg-white/10 border-white/20 text-white"
                          />
                        </div>
                        <div>
                          <Label htmlFor="prize_pool" className="text-white">Prize Pool (Total)</Label>
                          <Input 
                            id="prize_pool" 
                            type="number" 
                            value={formData.prize_pool} 
                            onChange={handleInputChange} 
                            className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                            placeholder="5000"
                          />
                        </div>
                        <div>
                          <Label htmlFor="entry_fee" className="text-white">Entry Fee (Per Player)</Label>
                          <Input 
                            id="entry_fee" 
                            type="number" 
                            value={formData.entry_fee} 
                            onChange={handleInputChange} 
                            className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                            placeholder="50"
                          />
                        </div>
                        <div>
                          <Label htmlFor="max_participants" className="text-white">Max Participants / Teams</Label>
                          <Input 
                            id="max_participants" 
                            type="number" 
                            value={formData.max_participants} 
                            onChange={handleInputChange} 
                            className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                            placeholder="25"
                          />
                        </div>
                        <div>
                          <Label htmlFor="telegram_channel_link" className="text-white">Telegram Channel Link</Label>
                          <Input 
                            id="telegram_channel_link" 
                            value={formData.telegram_channel_link} 
                            onChange={handleInputChange} 
                            className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                            placeholder="https://t.me/channel"
                          />
                        </div>
                        <div>
                            <Label htmlFor="room_id" className="text-white">Room ID</Label>
                            <Input id="room_id" value={formData.room_id} onChange={handleInputChange} className="bg-white/10 border-white/20 text-white" placeholder="Room ID (shared on Telegram)"/>
                        </div>
                        <div>
                            <Label htmlFor="room_password" className="text-white">Room Password</Label>
                            <Input id="room_password" value={formData.room_password} onChange={handleInputChange} className="bg-white/10 border-white/20 text-white" placeholder="Visible to players after joining"/>
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="banner_image" className="text-white flex items-center gap-2">
                          <Image className="w-4 h-4" />
                          Tournament Banner Image
                        </Label>
                        <div className="mt-2 space-y-2">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            id="image-upload"
                          />
                          <label
                            htmlFor="image-upload"
                            className="flex items-center justify-center w-full p-4 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-white/40 transition-colors"
                          >
                            <div className="text-center">
                              {uploading ? (
                                <div className="flex items-center gap-2 text-blue-400">
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
                                  Uploading...
                                </div>
                              ) : (
                                <>
                                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                  <p className="text-gray-400">Click to upload banner image</p>
                                </>
                              )}
                            </div>
                          </label>
                          {formData.banner_image && (
                            <div className="mt-2">
                              <img 
                                src={formData.banner_image} 
                                alt="Banner preview" 
                                className="w-full h-32 object-cover rounded-lg"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="description" className="text-white">Description</Label>
                        <Textarea 
                          id="description" 
                          value={formData.description} 
                          onChange={handleInputChange} 
                          className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                          placeholder="Tournament description..."
                        />
                      </div>
                      <div>
                        <Label htmlFor="stream_description" className="text-white">Stream Description</Label>
                        <Textarea 
                          id="stream_description" 
                          value={formData.stream_description} 
                          onChange={handleInputChange} 
                          className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                          placeholder="Description for Twitch/YouTube stream, if applicable..."
                        />
                      </div>
                      <div>
                        <Label htmlFor="rules" className="text-white">Rules</Label>
                        <Textarea 
                          id="rules" 
                          value={formData.rules} 
                          onChange={handleInputChange} 
                          className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                          placeholder="Tournament rules and regulations..."
                        />
                      </div>
                      <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold">
                        Create Tournament
                      </Button>
                    </form>
                  </CardContent>
                </Card>
            </TabsContent>
            
            <TabsContent value="withdrawals">
                <AdminWithdrawals/>
            </TabsContent>
        </Tabs>

        <Dialog open={showUserModal} onOpenChange={setShowUserModal}>
            <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
                <DialogHeader>
                    <DialogTitle>User Details</DialogTitle>
                </DialogHeader>
                {selectedUser && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-gray-400">Gaming Username</Label>
                                <p className="text-white">{selectedUser.gaming_username || 'Not set'}</p>
                            </div>
                            <div>
                                <Label className="text-gray-400">Email</Label>
                                <p className="text-white">{selectedUser.email}</p>
                            </div>
                            <div>
                                <Label className="text-gray-400">Free Fire UID</Label>
                                <p className="text-white">{selectedUser.free_fire_uid || 'Not set'}</p>
                            </div>
                            <div>
                                <Label className="text-gray-400">Mobile Number</Label>
                                <p className="text-white">{selectedUser.mobile_number || 'Not set'}</p>
                            </div>
                            <div>
                                <Label className="text-gray-400">Level</Label>
                                <p className="text-white">{selectedUser.level || 'Not set'}</p>
                            </div>
                            <div>
                                <Label className="text-gray-400">K/D Ratio</Label>
                                <p className="text-white">{selectedUser.kd_ratio || 'Not set'}</p>
                            </div>
                            <div>
                                <Label className="text-gray-400">Current Rank</Label>
                                <p className="text-white">{selectedUser.current_rank || 'Not set'}</p>
                            </div>
                            <div>
                                <Label className="text-gray-400">Total Earnings</Label>
                                <p className="text-green-400">₹{selectedUser.total_earnings || 0}</p>
                            </div>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>

        <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
            <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Payment Screenshot</DialogTitle>
                </DialogHeader>
                {selectedParticipant && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <Label className="text-gray-400">User</Label>
                                <p className="text-white">{selectedParticipant.username}</p>
                            </div>
                            <div>
                                <Label className="text-gray-400">UTR Number</Label>
                                <p className="text-yellow-400">{selectedParticipant.utr_number}</p>
                            </div>
                        </div>
                        
                        {selectedParticipant.payment_screenshot && (
                            <div>
                                <Label className="text-gray-400">Screenshot</Label>
                                <img 
                                    src={selectedParticipant.payment_screenshot} 
                                    alt="Payment screenshot" 
                                    className="w-full max-h-96 object-contain rounded-lg mt-2 border border-gray-700"
                                />
                            </div>
                        )}
                        
                        <div className="flex gap-2 justify-end">
                            <Button className="bg-green-600 hover:bg-green-700" onClick={() => { handleApprovePayment(selectedParticipant.id); setShowPaymentModal(false); }}>
                                Approve Payment
                            </Button>
                            <Button variant="destructive" onClick={() => { handleRejectPayment(selectedParticipant.id); setShowPaymentModal(false); }}>
                                Reject Payment
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
