
import React, { useState, useEffect, useCallback } from "react";
import { Tournament, TournamentParticipant, User } from "@/entities/all";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Check, X, IndianRupee, User as UserIcon, Hash, Clock, Trophy, Crown, Users, Trash2, Play, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { format } from "date-fns";

export default function AdminTournamentDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const [tournament, setTournament] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [processingWin, setProcessingWin] = useState(null);
  const [deletingTournament, setDeletingTournament] = useState(false);

  const loadDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [tData, pData] = await Promise.all([
        Tournament.get(id),
        TournamentParticipant.filter({ tournament_id: id }, "-created_date")
      ]);
      setTournament(tData);
      setParticipants(pData);
    } catch (error) {
      console.error("Failed to load tournament details:", error);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handlePaymentUpdate = async (participantId, newStatus) => {
    setUpdating(participantId);
    try {
        await TournamentParticipant.update(participantId, { payment_status: newStatus });
        await loadDetails();
        setUpdating(null);
    } catch (error) {
        console.error(`Failed to ${newStatus} payment:`, error);
        alert(`Failed to update payment status.`);
        setUpdating(null);
    }
  };

  const handleTournamentStatusUpdate = async (newStatus) => {
    try {
      await Tournament.update(tournament.id, { status: newStatus });
      setTournament({ ...tournament, status: newStatus });
      alert(`Tournament marked as ${newStatus}!`);
    } catch (error) {
      console.error("Failed to update tournament status:", error);
      alert("Failed to update tournament status.");
    }
  };

  const handleDeleteTournament = async () => {
    if (!confirm("Are you sure you want to delete this tournament? This action cannot be undone.")) {
      return;
    }
    
    setDeletingTournament(true);
    try {
      // Delete all participants first
      for (const participant of participants) {
        await TournamentParticipant.delete(participant.id);
      }
      
      // Then delete the tournament
      await Tournament.delete(tournament.id);
      alert("Tournament deleted successfully!");
      window.location.href = createPageUrl("Admin");
    } catch (error) {
      console.error("Failed to delete tournament:", error);
      alert("Failed to delete tournament.");
    }
    setDeletingTournament(false);
  };

  const handleMarkWinner = async (participant, position) => {
    setProcessingWin(participant.id);
    try {
      // Calculate prize based on position
      let prizeAmount = 0;
      if (position === 1) prizeAmount = tournament.prize_pool * 0.5; // 50% for 1st
      else if (position === 2) prizeAmount = tournament.prize_pool * 0.3; // 30% for 2nd  
      else if (position === 3) prizeAmount = tournament.prize_pool * 0.2; // 20% for 3rd

      // Update user's total earnings
      const currentUser = await User.filter({ email: participant.user_email });
      if (currentUser.length > 0) {
        const user = currentUser[0];
        const newEarnings = (user.total_earnings || 0) + prizeAmount;
        await User.update(user.id, { 
          total_earnings: newEarnings,
          tournaments_won: (user.tournaments_won || 0) + (position === 1 ? 1 : 0)
        });
      }

      // Update tournament with winners
      const updateData = {};
      if (position === 1) updateData.winner_1st = participant.username;
      else if (position === 2) updateData.winner_2nd = participant.username;
      else if (position === 3) updateData.winner_3rd = participant.username;
      
      await Tournament.update(tournament.id, updateData);

      alert(`${participant.username} marked as ${getPositionText(position)} place winner! ₹${prizeAmount} added to their account.`);
      await loadDetails();
      setProcessingWin(null);
    } catch (error) {
      console.error("Error marking winner:", error);
      alert("Failed to mark winner.");
      setProcessingWin(null);
    }
  };

  const getPositionText = (position) => {
    if (position === 1) return "1st";
    if (position === 2) return "2nd"; 
    if (position === 3) return "3rd";
    return position + "th";
  };

  const getStatusBadge = (status) => {
    switch (status) {
        case 'completed': 
          return { className: 'bg-green-600 text-white', text: 'Approved' };
        case 'pending_verification': 
          return { className: 'bg-yellow-600 text-black', text: 'Pending' };
        case 'rejected': 
          return { className: 'bg-red-600 text-white', text: 'Rejected' };
        case 'pending_payment':
          return { className: 'bg-gray-600 text-white', text: 'Not Paid' };
        default: 
          return { className: 'bg-gray-600 text-white', text: status };
    }
  };

  const pendingCount = participants.filter(p => p.payment_status === 'pending_verification').length;
  const approvedCount = participants.filter(p => p.payment_status === 'completed').length;
  const approvedParticipants = participants.filter(p => p.payment_status === 'completed');
  
  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
      <div className="text-white text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
        <p>Loading Tournament Details...</p>
      </div>
    </div>
  );
  
  if (!tournament) return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
      <div className="text-center text-red-400">Tournament not found.</div>
    </div>
  );

  const isSquadMode = tournament.mode === 'squad';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <Link to={createPageUrl("Admin")} className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-6">
            <ArrowLeft className="w-4 h-4"/> Back to Admin Panel
        </Link>

        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {tournament.title}
              </h1>
              <Badge className={
                tournament.status === 'completed' ? 'bg-green-600' :
                tournament.status === 'ongoing' ? 'bg-yellow-600' : 'bg-purple-600'
              }>{tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}</Badge>
            </div>
            
            <div className="flex gap-2">
              {tournament.status === 'upcoming' && (
                <Button 
                  onClick={() => handleTournamentStatusUpdate('ongoing')} 
                  className="bg-yellow-600 hover:bg-yellow-700"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start Tournament
                </Button>
              )}
              
              {tournament.status === 'ongoing' && (
                <Button 
                  onClick={() => handleTournamentStatusUpdate('completed')} 
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Complete Tournament
                </Button>
              )}
              
              <Button 
                onClick={handleDeleteTournament} 
                variant="destructive"
                disabled={deletingTournament}
                className="bg-red-600 hover:bg-red-700"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                {deletingTournament ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>

          {tournament.room_id && (
            <Card className="mt-4 bg-white/10 backdrop-blur-lg border border-white/20">
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="text-sm text-gray-300">Room ID: <span className="font-semibold text-white">{tournament.room_id}</span></div>
                <div className="text-sm text-gray-300">Room Password: <span className="font-semibold text-white">{tournament.room_password}</span></div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-white">{participants.length}</div>
              <div className="text-sm text-gray-300">Total Registered</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-400">{approvedCount}</div>
              <div className="text-sm text-gray-300">Approved</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-400">{pendingCount}</div>
              <div className="text-sm text-gray-300">Pending Verification</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-400">₹{tournament.prize_pool?.toLocaleString()}</div>
              <div className="text-sm text-gray-300">Prize Pool</div>
            </CardContent>
          </Card>
        </div>

        {pendingCount > 0 && (
          <Alert className="mb-6 border-yellow-500/50 bg-yellow-900/20 backdrop-blur-lg">
            <Clock className="h-4 w-4" />
            <AlertDescription className="text-yellow-200">
              You have {pendingCount} payment(s) pending verification. Please review them.
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="registrations" className="w-full">
          <TabsList className="mb-6 bg-white/10 backdrop-blur-lg border border-white/20">
            <TabsTrigger value="registrations" className="data-[state=active]:bg-blue-600">
              {isSquadMode ? <Users className="w-4 h-4 mr-2" /> : <UserIcon className="w-4 h-4 mr-2" />}
              Registrations ({participants.length})
            </TabsTrigger>
            <TabsTrigger value="winners" className="data-[state=active]:bg-purple-600">
              <Trophy className="w-4 h-4 mr-2" />
              Select Winners ({approvedCount})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="registrations">
            <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    {isSquadMode ? <Users className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
                    Registered {isSquadMode ? `Teams (${participants.length} / ${tournament.max_participants})` : `Players (${participants.length} / ${tournament.max_participants})`}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-white/20">
                                    <TableHead className="text-white">{isSquadMode ? "Team Details" : "Player Details"}</TableHead>
                                    <TableHead className="text-white">Payment Info</TableHead>
                                    <TableHead className="text-white">Status</TableHead>
                                    <TableHead className="text-white">Joined</TableHead>
                                    <TableHead className="text-white text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {participants.map(p => {
                                  const statusInfo = getStatusBadge(p.payment_status);
                                  return (
                                    <TableRow key={p.id} className="border-white/10">
                                        <TableCell>
                                          <div className="space-y-1">
                                            <div className="font-semibold text-white">{isSquadMode ? p.team_name : p.username}</div>
                                            {isSquadMode && <div className="text-sm text-purple-300">Leader: {p.username} ({p.free_fire_uid})</div>}
                                            {!isSquadMode && <div className="text-sm text-gray-300">UID: {p.free_fire_uid}</div>}
                                            <div className="text-sm text-gray-400">{p.user_email}</div>
                                            {isSquadMode && (
                                                <div className="text-xs text-gray-400 pt-2 border-t border-gray-700 mt-2">
                                                    {p.teammate2_name && <div>P2: {p.teammate2_name} ({p.teammate2_uid})</div>}
                                                    {p.teammate3_name && <div>P3: {p.teammate3_name} ({p.teammate3_uid})</div>}
                                                    {p.teammate4_name && <div>P4: {p.teammate4_name} ({p.teammate4_uid})</div>}
                                                </div>
                                            )}
                                          </div>
                                        </TableCell>
                                        <TableCell>
                                          {tournament.entry_fee > 0 ? (
                                            <div className="space-y-1">
                                              <div className="flex items-center text-green-400 font-semibold">
                                                <IndianRupee className="w-4 h-4 mr-1" />
                                                ₹{isSquadMode ? tournament.entry_fee * 4 : tournament.entry_fee}
                                              </div>
                                              {p.utr_number ? (
                                                <div className="flex items-center text-sm">
                                                  <Hash className="w-3 h-3 mr-1 text-gray-400" />
                                                  <span className="font-mono text-yellow-400">{p.utr_number}</span>
                                                </div>
                                              ) : (
                                                <div className="text-sm text-red-400">No UTR provided</div>
                                              )}
                                            </div>
                                          ) : (
                                            <Badge className="bg-green-600 text-white">FREE</Badge>
                                          )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={statusInfo.className}>
                                                {statusInfo.text}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm text-gray-300">
                                          {format(new Date(p.created_date), "MMM d, h:mm a")}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {p.payment_status === 'pending_verification' && (
                                                <div className="flex gap-2 justify-end">
                                                    <Button 
                                                      size="sm" 
                                                      className="bg-green-600 hover:bg-green-700" 
                                                      onClick={() => handlePaymentUpdate(p.id, 'completed')}
                                                      disabled={updating === p.id}
                                                    >
                                                        <Check className="w-4 h-4"/>
                                                        {updating === p.id ? "..." : "Approve"}
                                                    </Button>
                                                    <Button 
                                                      size="sm" 
                                                      variant="destructive" 
                                                      className="bg-red-600 hover:bg-red-700" 
                                                      onClick={() => handlePaymentUpdate(p.id, 'rejected')}
                                                      disabled={updating === p.id}
                                                    >
                                                        <X className="w-4 h-4"/>
                                                        {updating === p.id ? "..." : "Reject"}
                                                    </Button>
                                                </div>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                  );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="winners">
            <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Crown className="w-5 h-5" />
                  Select Tournament Winners
                </CardTitle>
              </CardHeader>
              <CardContent>
                {approvedParticipants.length === 0 ? (
                  <div className="text-center py-12">
                    <Trophy className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">No approved participants yet.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {(tournament.winner_1st || tournament.winner_2nd || tournament.winner_3rd) && (
                      <Alert className="border-yellow-500/50 bg-yellow-900/20">
                        <Trophy className="h-4 w-4" />
                        <AlertDescription className="text-yellow-200">
                          Winners already selected for this tournament.
                        </AlertDescription>
                      </Alert>
                    )}
                    
                    <div className="grid gap-4">
                      {approvedParticipants.map(p => (
                        <div key={p.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                          <div>
                            <div className="font-semibold text-white">{isSquadMode ? p.team_name : p.username}</div>
                            <div className="text-sm text-gray-300">UID: {p.free_fire_uid}</div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="bg-yellow-600 hover:bg-yellow-700"
                              onClick={() => handleMarkWinner(p, 1)}
                              disabled={processingWin === p.id || tournament.winner_1st}
                            >
                              {processingWin === p.id ? "..." : "1st Place"}
                            </Button>
                            <Button
                              size="sm"
                              className="bg-gray-600 hover:bg-gray-700"
                              onClick={() => handleMarkWinner(p, 2)}
                              disabled={processingWin === p.id || tournament.winner_2nd}
                            >
                              {processingWin === p.id ? "..." : "2nd Place"}
                            </Button>
                            <Button
                              size="sm"
                              className="bg-orange-600 hover:bg-orange-700"
                              onClick={() => handleMarkWinner(p, 3)}
                              disabled={processingWin === p.id || tournament.winner_3rd}
                            >
                              {processingWin === p.id ? "..." : "3rd Place"}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
