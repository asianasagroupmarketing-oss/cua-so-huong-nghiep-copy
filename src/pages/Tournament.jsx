
import React, { useState, useEffect, useCallback } from "react";
import { Tournament, User, TournamentParticipant } from "@/entities/all";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import {
  Trophy, Users, Calendar, IndianRupee, Zap, Info, Copy, Check, CheckCircle, AlertTriangle, Send, Clock, MessageSquare, KeyRound, Upload, UserX
} from "lucide-react";
import { format, isValid } from "date-fns";
import { createPageUrl } from "@/utils";
import { UploadFile } from "@/integrations/Core";
import { motion, AnimatePresence } from "framer-motion";

export default function TournamentPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const [tournament, setTournament] = useState(null);
  const [user, setUser] = useState(null);
  const [participant, setParticipant] = useState(null);
  const [participantCount, setParticipantCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showFullModal, setShowFullModal] = useState(false);
  const [joinStep, setJoinStep] = useState(1);
  const [isJoining, setIsJoining] = useState(false);
  const [uploading, setUploading] = useState(false);
  const upiId = "vik657@axl";
  const [copied, setCopied] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [utr, setUtr] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState("");
  const [squadData, setSquadData] = useState({
      team_name: "",
      teammate2_name: "", teammate2_uid: "",
      teammate3_name: "", teammate3_uid: "",
      teammate4_name: "", teammate4_uid: "",
  });
  const [vsData, setVsData] = useState({
    opponent_name: "",
    opponent_uid: ""
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tournamentData, userData] = await Promise.all([
        Tournament.filter({ id }),
        User.me().catch(() => null)
      ]);

      if (tournamentData.length === 0) {
        setError("Tournament not found");
        return;
      }

      setTournament(tournamentData[0]);
      setUser(userData);

      // Load participant count
      const allParticipants = await TournamentParticipant.filter({ tournament_id: id });
      setParticipantCount(allParticipants.length);

      if (userData) {
        const userParticipant = allParticipants.find(p => p.user_email === userData.email);
        setParticipant(userParticipant);
      }
    } catch (error) {
      console.error("Error loading tournament:", error);
      setError("Failed to load tournament details");
    }
    setLoading(false);
  }, [id]); // id is a dependency because it's used inside loadData

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id, loadData]); // loadData is now a dependency because it's defined with useCallback

  const handleJoinClick = () => {
    if (!user) {
      User.loginWithRedirect(window.location.href);
      return;
    }

    // Check if tournament is full
    if (participantCount >= tournament.max_participants) {
      setShowFullModal(true);
      return;
    }

    if (!user.gaming_username || !user.free_fire_uid || !user.mobile_number || !user.level) {
      setShowProfileModal(true);
      return;
    }
    setShowJoinModal(true);
    setJoinStep(1);
  };

  const handleSquadInputChange = (e) => {
    const { id, value } = e.target;
    setSquadData(prev => ({...prev, [id]: value}));
  };

  const handleVsInputChange = (e) => {
    const { id, value } = e.target;
    setVsData(prev => ({...prev, [id]: value}));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      setPaymentScreenshot(file_url);
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to upload image");
    }
    setUploading(false);
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const generateQRCode = () => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${upiId}&pn=Free%20Fire%20Arena&am=${tournament.entry_fee}&cu=INR`;
  };

  const handleJoinTournament = async () => {
    if (!user || !tournament) return;

    setIsJoining(true);
    try {
      const participantData = {
        tournament_id: id,
        user_email: user.email,
        username: user.gaming_username,
        free_fire_uid: user.free_fire_uid,
        mobile_number: user.mobile_number,
        payment_status: tournament.entry_fee > 0 ? "pending_verification" : "completed",
        utr_number: utr,
        payment_screenshot: paymentScreenshot
      };

      // Add mode-specific data
      if (tournament.mode === 'squad') {
        participantData.team_name = squadData.team_name;
        participantData.teammate2_name = squadData.teammate2_name;
        participantData.teammate2_uid = squadData.teammate2_uid;
        participantData.teammate3_name = squadData.teammate3_name;
        participantData.teammate3_uid = squadData.teammate3_uid;
        participantData.teammate4_name = squadData.teammate4_name;
        participantData.teammate4_uid = squadData.teammate4_uid;
      } else if (tournament.mode === '1vs1' || tournament.mode === '1vs4') {
        participantData.opponent_name = vsData.opponent_name;
        participantData.opponent_uid = vsData.opponent_uid;
      }

      await TournamentParticipant.create(participantData);
      alert("Successfully joined tournament!");
      setShowJoinModal(false);
      await loadData(); // Refresh data
    } catch (error) {
      console.error("Error joining tournament:", error);
      alert("Failed to join tournament. Please try again.");
    }
    setIsJoining(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p>Loading tournament details...</p>
        </div>
      </div>
    );
  }

  if (error || !tournament) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center">
        <div className="text-center text-white">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Tournament Not Found</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <Link to={createPageUrl("Tournaments")}>
            <Button className="bg-gradient-to-r from-purple-600 to-cyan-600">
              View All Tournaments
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isRegistrationOpen = tournament.status === 'upcoming';
  const isTournamentFull = participantCount >= tournament.max_participants;
  const canJoin = isRegistrationOpen && !participant && !isTournamentFull;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600 rounded-full blur-3xl opacity-5"
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 20, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-600 rounded-full blur-3xl opacity-5"
          animate={{ scale: [1.2, 1, 1.2], rotate: [360, 180, 0] }}
          transition={{ duration: 25, repeat: Infinity }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8">
        {/* Tournament Header */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="relative mb-8">
            {tournament.banner_image ? (
              <img
                src={tournament.banner_image}
                alt={tournament.title}
                className="w-full h-64 object-cover rounded-2xl shadow-2xl"
              />
            ) : (
              <div className="w-full h-64 bg-gradient-to-br from-purple-900 to-cyan-900 rounded-2xl flex items-center justify-center">
                <Trophy className="h-24 w-24 text-yellow-400" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-end">
              <div className="p-8 w-full">
                <h1 className="text-4xl md:text-6xl font-black text-white mb-4 shadow-lg">
                  {tournament.title}
                </h1>
                <div className="flex flex-wrap justify-center gap-4">
                  <Badge className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-4 py-2 text-lg">
                    {tournament.mode.toUpperCase().replace('_', ' ')}
                  </Badge>
                  <Badge className={`px-4 py-2 text-lg ${
                    tournament.status === 'upcoming' ? 'bg-blue-600' :
                    tournament.status === 'ongoing' ? 'bg-green-600' : 'bg-gray-600'
                  }`}>
                    {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tournament Info Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-green-600/20 to-green-400/10 backdrop-blur-lg rounded-2xl p-6 border border-green-500/30"
          >
            <IndianRupee className="h-12 w-12 text-green-400 mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">₹{tournament.prize_pool.toLocaleString()}</h3>
            <p className="text-green-300">Prize Pool</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-blue-600/20 to-blue-400/10 backdrop-blur-lg rounded-2xl p-6 border border-blue-500/30"
          >
            <Users className="h-12 w-12 text-blue-400 mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">{participantCount}/{tournament.max_participants}</h3>
            <p className="text-blue-300">Participants</p>
            {isTournamentFull && (
              <Badge className="bg-red-600 text-white mt-2">FULL</Badge>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-purple-600/20 to-purple-400/10 backdrop-blur-lg rounded-2xl p-6 border border-purple-500/30"
          >
            <Calendar className="h-12 w-12 text-purple-400 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">
              {tournament.date_time && isValid(new Date(tournament.date_time))
                ? format(new Date(tournament.date_time), "MMM d, yyyy")
                : "TBA"}
            </h3>
            <p className="text-purple-300">Tournament Date</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-yellow-600/20 to-yellow-400/10 backdrop-blur-lg rounded-2xl p-6 border border-yellow-500/30"
          >
            <Zap className="h-12 w-12 text-yellow-400 mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">₹{tournament.entry_fee}</h3>
            <p className="text-yellow-300">Entry Fee</p>
          </motion.div>
        </div>

        {/* Tournament Details & Actions */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Tournament Details */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <Info className="h-6 w-6 text-cyan-400" />
              Tournament Details
            </h2>

            <div className="space-y-4 text-gray-300">
              <p>{tournament.description}</p>

              {tournament.rules && (
                <div>
                  <h3 className="font-semibold text-white mb-2">Rules & Regulations:</h3>
                  <p className="text-sm">{tournament.rules}</p>
                </div>
              )}

              {tournament.telegram_channel_link && (
                <div className="mt-6">
                  <Link to={tournament.telegram_channel_link} target="_blank">
                    <Button className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white">
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Join Telegram Channel
                    </Button>
                  </Link>
                </div>
              )}

              {/* Room Details for Ongoing/Completed tournaments */}
              {(tournament.status === 'ongoing' || tournament.status === 'completed') &&
               participant && participant.payment_status === 'completed' && (
                <div className="mt-6 p-4 bg-yellow-600/20 rounded-lg border border-yellow-500/50">
                  <h3 className="font-semibold text-yellow-300 mb-3 flex items-center gap-2">
                    <KeyRound className="h-4 w-4" />
                    Room Details
                  </h3>
                  {tournament.room_id && (
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-white">Room ID:</span>
                      <span className="font-mono bg-gray-800 px-2 py-1 rounded text-cyan-300">{tournament.room_id}</span>
                      <Button size="sm" variant="ghost" onClick={() => copyToClipboard(tournament.room_id)}>
                        {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  )}
                  {tournament.room_password && (
                    <div className="flex items-center gap-2">
                      <span className="text-white">Password:</span>
                      <span className="font-mono bg-gray-800 px-2 py-1 rounded text-yellow-300">{tournament.room_password}</span>
                      <Button size="sm" variant="ghost" onClick={() => copyToClipboard(tournament.room_password)}>
                        {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>

          {/* Registration/Status */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Registration Status</h2>

            {participant ? (
              <div className="space-y-4">
                <Alert className="border-green-500/50 bg-green-900/20">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <AlertDescription className="text-green-200">
                    You are registered for this tournament!
                  </AlertDescription>
                </Alert>

                <div className="bg-gray-800/50 rounded-lg p-4">
                  <p className="text-gray-300 mb-2">Payment Status:</p>
                  <Badge className={
                    participant.payment_status === 'completed' ? 'bg-green-600' :
                    participant.payment_status === 'pending_verification' ? 'bg-yellow-600' :
                    participant.payment_status === 'rejected' ? 'bg-red-600' : 'bg-gray-600'
                  }>
                    {participant.payment_status.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {isTournamentFull ? (
                  <Alert className="border-red-500/50 bg-red-900/20">
                    <UserX className="h-4 w-4 text-red-500" />
                    <AlertDescription className="text-red-200">
                      This tournament is full. Registration is closed.
                    </AlertDescription>
                  </Alert>
                ) : canJoin ? (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      onClick={handleJoinClick}
                      className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white py-4 text-lg font-bold rounded-xl shadow-lg shadow-purple-500/30"
                    >
                      <Trophy className="mr-3 h-6 w-6" />
                      Join Tournament - ₹{tournament.entry_fee}
                    </Button>
                  </motion.div>
                ) : !isRegistrationOpen ? (
                  <Alert className="border-gray-500/50 bg-gray-900/20">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <AlertDescription className="text-gray-300">
                      Registration is closed for this tournament.
                    </AlertDescription>
                  </Alert>
                ) : null}

                {!user && (
                  <Button
                    onClick={() => User.loginWithRedirect(window.location.href)}
                    variant="outline"
                    className="w-full border-purple-500 text-purple-300 hover:bg-purple-900/50"
                  >
                    Login to Register
                  </Button>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Tournament Full Modal */}
      <Dialog open={showFullModal} onOpenChange={setShowFullModal}>
        <DialogContent className="bg-gray-900 border-red-500/50 text-white">
          <DialogHeader>
            <DialogTitle className="text-red-400 flex items-center gap-2">
              <UserX className="h-5 w-5" />
              Tournament Full
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              Sorry, this tournament has reached its maximum capacity of {tournament.max_participants} participants.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowFullModal(false)}>
              Close
            </Button>
            <Link to={createPageUrl("Tournaments")}>
              <Button className="bg-gradient-to-r from-purple-600 to-cyan-600">
                View Other Tournaments
              </Button>
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Join Tournament Modal */}
      <Dialog open={showJoinModal} onOpenChange={setShowJoinModal}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>Join Tournament: {tournament?.title}</DialogTitle>
            <DialogDescription>
              Step {joinStep} of {tournament?.entry_fee > 0 ? '3' : '2'} - Complete your registration
            </DialogDescription>
          </DialogHeader>

          <AnimatePresence mode="wait">
            <motion.div
              key={joinStep}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="px-6 py-4"
            >
              {joinStep === 1 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-purple-400">Registration Details</h3>

                  {/* Squad Registration */}
                  {tournament.mode === 'squad' && (
                    <div className="space-y-4 p-4 bg-white/5 rounded-lg">
                      <h4 className="font-semibold text-white">Your Squad</h4>
                      <div>
                        <Label htmlFor="team_name" className="text-gray-300">Team Name *</Label>
                        <Input
                          id="team_name"
                          value={squadData.team_name}
                          onChange={handleSquadInputChange}
                          className="bg-gray-800 border-gray-700 text-white"
                          placeholder="Enter your team name"
                          required
                        />
                      </div>
                      {[2, 3, 4].map((num) => (
                        <div key={num} className="grid md:grid-cols-2 gap-4 border-t border-gray-700 pt-3">
                            <div>
                                <Label htmlFor={`teammate${num}_name`} className="text-gray-300">Teammate {num} Name *</Label>
                                <Input id={`teammate${num}_name`} value={squadData[`teammate${num}_name`]} onChange={handleSquadInputChange} className="bg-gray-800 border-gray-700 text-white" required />
                            </div>
                            <div>
                                <Label htmlFor={`teammate${num}_uid`} className="text-gray-300">Teammate {num} UID *</Label>
                                <Input id={`teammate${num}_uid`} value={squadData[`teammate${num}_uid`]} onChange={handleSquadInputChange} className="bg-gray-800 border-gray-700 text-white" required />
                            </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 1vs1 and 1vs4 Registration */}
                  {(tournament.mode === '1vs1' || tournament.mode === '1vs4') && (
                    <div className="space-y-4 p-4 bg-white/5 rounded-lg">
                        <h4 className="font-semibold text-white">Opponent Details</h4>
                        <div>
                            <Label htmlFor="opponent_name" className="text-gray-300">Opponent Name *</Label>
                            <Input id="opponent_name" value={vsData.opponent_name} onChange={handleVsInputChange} className="bg-gray-800 border-gray-700 text-white" placeholder="Enter opponent's name" required />
                        </div>
                        <div>
                            <Label htmlFor="opponent_uid" className="text-gray-300">Opponent UID *</Label>
                            <Input id="opponent_uid" value={vsData.opponent_uid} onChange={handleVsInputChange} className="bg-gray-800 border-gray-700 text-white" placeholder="Enter opponent's UID" required />
                        </div>
                    </div>
                  )}

                  {/* Solo, Duo, Clash Squad, Battle Royale - No additional fields needed */}
                  {(['solo', 'duo', 'clash_squad', 'battle_royale'].includes(tournament.mode)) && (
                    <div className="text-center py-8 bg-white/5 rounded-lg">
                      <Trophy className="h-16 w-16 text-yellow-400 mx-auto mb-4" />
                      <p className="text-gray-300">Ready to join this {tournament.mode} tournament!</p>
                      <p className="text-sm text-gray-400">Your gaming profile details will be used.</p>
                    </div>
                  )}

                  <DialogFooter className="pt-4">
                    <Button variant="outline" onClick={() => setShowJoinModal(false)}>
                      Cancel
                    </Button>
                    <Button
                      onClick={() => setJoinStep(tournament.entry_fee > 0 ? 2 : 3)}
                      className="bg-gradient-to-r from-purple-600 to-cyan-600"
                    >
                      {tournament.entry_fee > 0 ? 'Next: Payment →' : 'Complete Registration'}
                    </Button>
                  </DialogFooter>
                </div>
              )}

              {joinStep === 2 && tournament.entry_fee > 0 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-purple-400">Payment - ₹{tournament.entry_fee}</h3>

                  <div className="flex flex-col md:flex-row gap-6 items-center">
                    <div className="text-center flex-shrink-0">
                      <img
                        src={generateQRCode()}
                        alt="UPI QR Code"
                        className="mx-auto mb-2 rounded-lg border-4 border-gray-700 p-1 bg-white"
                      />
                      <div className="bg-gray-800 p-3 rounded-lg flex items-center justify-center gap-2">
                        <span className="font-mono text-cyan-400">{upiId}</span>
                        <Button size="icon" variant="ghost" onClick={() => copyToClipboard(upiId)} className="h-7 w-7">
                          {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-4 w-full">
                      <div>
                        <Label htmlFor="utr" className="text-gray-300">UTR Number *</Label>
                        <Input
                          id="utr" value={utr} onChange={(e) => setUtr(e.target.value)}
                          className="bg-gray-800 border-gray-700 text-white" placeholder="Enter 12-digit UTR number" required
                        />
                      </div>

                      <div>
                        <Label className="text-gray-300">Payment Screenshot *</Label>
                        <div className="mt-1">
                          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="screenshot-upload" />
                          <label htmlFor="screenshot-upload" className="flex items-center justify-center w-full p-4 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-purple-500 transition-colors">
                            <div className="text-center">
                              {uploading ? (
                                <div className="flex items-center gap-2 text-blue-400">
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div> Uploading...
                                </div>
                              ) : paymentScreenshot ? (
                                <div className="flex items-center gap-2 text-green-400">
                                  <CheckCircle className="w-5 h-5" /> Screenshot Uploaded!
                                </div>
                              ) : (
                                <div className="flex items-center gap-2 text-gray-400">
                                  <Upload className="w-5 h-5" /> Click to upload
                                </div>
                              )}
                            </div>
                          </label>
                          {paymentScreenshot && ( <img src={paymentScreenshot} alt="Payment screenshot" className="w-24 h-auto object-cover rounded-lg mt-2 border border-gray-600"/> )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <DialogFooter className="pt-4">
                    <Button variant="outline" onClick={() => setJoinStep(1)}>
                      ← Back
                    </Button>
                    <Button
                      onClick={() => setJoinStep(3)}
                      disabled={!utr || !paymentScreenshot}
                      className="bg-gradient-to-r from-purple-600 to-cyan-600"
                    >
                      Continue →
                    </Button>
                  </DialogFooter>
                </div>
              )}

              {joinStep === 3 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-purple-400">Confirm Registration</h3>

                  <div className="bg-white/10 p-4 rounded-lg space-y-2 border border-purple-500/30">
                    <h4 className="text-white font-bold">{tournament.title}</h4>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Mode:</span>
                        <span className="font-semibold text-white">{tournament.mode}</span>
                    </div>
                     <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Entry Fee:</span>
                        <span className="font-semibold text-white">₹{tournament.entry_fee}</span>
                    </div>
                    {tournament.mode === 'squad' && squadData.team_name && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Team:</span>
                        <span className="font-semibold text-white">{squadData.team_name}</span>
                      </div>
                    )}
                  </div>

                  <Alert className="bg-blue-900/50 border-blue-500/50">
                    <Info className="h-4 w-4 text-blue-300" />
                    <AlertDescription className="text-blue-200">
                      After clicking "Join Tournament", your registration will be submitted. You'll receive confirmation once approved.
                    </AlertDescription>
                  </Alert>

                  <DialogFooter className="pt-4">
                    <Button variant="outline" onClick={() => setJoinStep(tournament.entry_fee > 0 ? 2 : 1)}>
                      ← Back
                    </Button>
                    <Button
                      onClick={handleJoinTournament}
                      disabled={isJoining}
                      className="bg-gradient-to-r from-green-600 to-emerald-600"
                    >
                      {isJoining ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Joining...
                        </div>
                      ) : (
                        <>
                          <Send className="mr-2 h-4 w-4" />
                          Join Tournament
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      {/* Profile Completion Modal */}
      <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white">
          <DialogHeader>
            <DialogTitle>Complete Your Profile</DialogTitle>
            <DialogDescription>
              Please complete your gaming profile before joining tournaments.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-300 mb-4">
              You need to complete your profile with gaming username, Free Fire UID, mobile number, and level.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProfileModal(false)}>
              Cancel
            </Button>
            <Link to={createPageUrl("Register")}>
              <Button className="bg-gradient-to-r from-purple-600 to-cyan-600">
                Complete Profile
              </Button>
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
