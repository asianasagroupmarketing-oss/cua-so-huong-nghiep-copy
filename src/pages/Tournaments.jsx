import React, { useState, useEffect } from "react";
import { Tournament } from "@/entities/Tournament";
import { User } from "@/entities/User";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import TournamentCard from "../components/home/TournamentCard";
import { Trophy, Clock, CheckCircle, Filter, Users, Target, Swords, Crown, Gamepad2, Zap } from "lucide-react";
import { differenceInDays, differenceInHours, differenceInMinutes, isValid } from "date-fns";
import { motion } from "framer-motion";

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [selectedMode, setSelectedMode] = useState("all");

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const userData = await User.me().catch(() => null);
      setUser(userData);

      if (userData) {
        const allTournaments = await Tournament.list("-date_time");
        setTournaments(allTournaments);
      } else {
        setTournaments([]);
      }
    } catch (error) {
      console.error("Error loading initial data:", error);
      setTournaments([]);
    }
    setLoading(false);
  };

  const handleLogin = async () => {
    await User.loginWithRedirect(window.location.href);
  };

  const getTimeUntilTournament = (dateTime) => {
    if (!dateTime || !isValid(new Date(dateTime))) {
        return 'TBD';
    }
    const now = new Date();
    const tournamentDate = new Date(dateTime);
    
    if (tournamentDate < now) return "Started";
    
    const days = differenceInDays(tournamentDate, now);
    const hours = differenceInHours(tournamentDate, now) % 24;
    const minutes = differenceInMinutes(tournamentDate, now) % 60;
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const filterTournaments = (status, mode = "all") => {
    return tournaments.filter(t => {
      const statusMatch = t.status === status;
      const modeMatch = mode === "all" || t.mode === mode;
      return statusMatch && modeMatch;
    });
  };

  const getFilteredTournaments = (status) => {
    return filterTournaments(status, selectedMode);
  };

  const gameModes = [
    { value: "all", label: "All Modes", icon: Gamepad2, color: "text-gray-400" },
    { value: "solo", label: "Solo", icon: Users, color: "text-blue-400" },
    { value: "duo", label: "Duo", icon: Users, color: "text-green-400" },
    { value: "squad", label: "Squad", icon: Users, color: "text-purple-400" },
    { value: "1vs1", label: "1 vs 1", icon: Swords, color: "text-red-400" },
    { value: "1vs4", label: "1 vs 4", icon: Target, color: "text-orange-400" },
    { value: "clash_squad", label: "Clash Squad", icon: Crown, color: "text-yellow-400" },
    { value: "battle_royale", label: "Battle Royale", icon: Trophy, color: "text-cyan-400" }
  ];

  const getModeStats = () => {
    const stats = {};
    gameModes.forEach(mode => {
      if (mode.value === "all") {
        stats[mode.value] = tournaments.length;
      } else {
        stats[mode.value] = tournaments.filter(t => t.mode === mode.value).length;
      }
    });
    return stats;
  };

  const renderTournamentList = (list) => {
    if (loading) {
      return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
             <motion.div
               key={i}
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: i * 0.1 }}
               className="bg-gray-800 rounded-xl p-6 animate-pulse"
             >
                <div className="h-48 bg-gray-700 rounded-lg mb-4"></div>
                <div className="h-6 bg-gray-700 rounded mb-3"></div>
                <div className="h-4 bg-gray-700 rounded w-2/3 mb-4"></div>
                 <div className="h-10 bg-gray-700 rounded-lg mt-6"></div>
            </motion.div>
          ))}
        </div>
      );
    }
    
    if (list.length === 0) {
      return (
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20"
        >
          <Trophy className="h-20 w-20 text-gray-600 mx-auto mb-6" />
          <h3 className="text-2xl font-semibold text-gray-300 mb-2">No Tournaments Found</h3>
          <p className="text-gray-500">Check back later for new events in this category!</p>
        </motion.div>
      );
    }
    
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {list.map((tournament, index) => (
          <motion.div
            key={tournament.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <TournamentCard 
              tournament={tournament} 
              timeUntil={getTimeUntilTournament(tournament.date_time)}
            />
          </motion.div>
        ))}
      </div>
    );
  };

  const modeStats = getModeStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600 rounded-full blur-3xl opacity-5 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-600 rounded-full blur-3xl opacity-5 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 right-1/3 w-60 h-60 bg-orange-600 rounded-full blur-3xl opacity-5 animate-pulse delay-500"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-6">
            <div className="relative">
              <Trophy className="w-20 h-20 text-yellow-400" />
              <div className="absolute inset-0 bg-yellow-400 blur-2xl opacity-30 animate-pulse"></div>
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            <span className="gaming-gradient">Epic Tournaments</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Choose your battlefield. Master your game mode. Claim your victory.
          </p>
        </motion.div>

        {!user && !loading && (
           <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             className="text-center py-20 bg-gradient-to-br from-gray-900/50 to-gray-800/30 rounded-xl border border-gray-700 mb-12"
           >
            <Trophy className="h-20 w-20 text-gray-600 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-gray-300 mb-2">Login to View Tournaments</h3>
            <p className="text-gray-500 mb-6">Please log in to see upcoming, ongoing, and completed tournaments.</p>
            <Button onClick={handleLogin} className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-bold px-8 py-3 rounded-full">
              <Zap className="mr-2 h-4 w-4" />
              Login to Continue
            </Button>
          </motion.div>
        )}

        {user && (
          <>
            {/* Game Mode Filter */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <Card className="bg-white/5 backdrop-blur-lg border border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <Filter className="w-5 h-5 text-purple-400" />
                    <h3 className="text-lg font-semibold text-white">Filter by Game Mode</h3>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                    {gameModes.map((mode) => {
                      const Icon = mode.icon;
                      const isSelected = selectedMode === mode.value;
                      const count = modeStats[mode.value] || 0;
                      
                      return (
                        <motion.button
                          key={mode.value}
                          onClick={() => setSelectedMode(mode.value)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`p-3 rounded-xl border transition-all duration-300 ${
                            isSelected 
                              ? 'bg-gradient-to-br from-purple-600/20 to-cyan-600/20 border-purple-500 shadow-lg shadow-purple-500/20' 
                              : 'bg-white/5 border-gray-700 hover:border-purple-500/50 hover:bg-white/10'
                          }`}
                        >
                          <Icon className={`w-6 h-6 mx-auto mb-2 ${isSelected ? 'text-purple-400' : mode.color}`} />
                          <div className="text-xs font-medium text-white mb-1">{mode.label}</div>
                          <Badge variant="outline" className={`text-xs ${isSelected ? 'border-purple-400 text-purple-300' : 'border-gray-600 text-gray-400'}`}>
                            {count}
                          </Badge>
                        </motion.button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <Tabs defaultValue="upcoming" className="w-full">
              <div className="flex justify-center mb-8">
                <TabsList className="bg-gray-800 border border-gray-700 p-2 rounded-xl">
                  <TabsTrigger value="upcoming" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-cyan-600">
                    <Trophy className="w-4 h-4" /> Upcoming
                  </TabsTrigger>
                  <TabsTrigger value="ongoing" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-red-600">
                    <Clock className="w-4 h-4" /> Live
                  </TabsTrigger>
                  <TabsTrigger value="completed" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-emerald-600">
                    <CheckCircle className="w-4 h-4" /> Completed
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <TabsContent value="upcoming">
                {renderTournamentList(getFilteredTournaments("upcoming"))}
              </TabsContent>
              <TabsContent value="ongoing">
                {renderTournamentList(getFilteredTournaments("ongoing"))}
              </TabsContent>
              <TabsContent value="completed">
                {renderTournamentList(getFilteredTournaments("completed"))}
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
}