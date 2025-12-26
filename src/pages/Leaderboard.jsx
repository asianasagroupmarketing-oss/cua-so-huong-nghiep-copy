
import React, { useState, useEffect, useMemo } from 'react';
import { User } from '@/entities/User';
import { Button } from '@/components/ui/button';
import { Trophy, Crown, Award, Star, Users } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LeaderboardPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rankingCriteria, setRankingCriteria] = useState('earnings'); // 'earnings', 'level', 'rank'

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const allUsers = await User.list();
        setUsers(allUsers.filter(u => u.gaming_username)); // Only show users with a gaming profile
      } catch (error) {
        console.error("Failed to fetch users:", error);
      }
      setLoading(false);
    };

    fetchUsers();
  }, []);

  const rankOrder = {
    "Grand Master": 7,
    "Heroic": 6,
    "Diamond": 5,
    "Platinum": 4,
    "Gold": 3,
    "Silver": 2,
    "Bronze": 1
  };

  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      switch (rankingCriteria) {
        case 'level':
          return (b.level || 0) - (a.level || 0);
        case 'rank':
          return (rankOrder[b.current_rank] || 0) - (rankOrder[a.current_rank] || 0);
        case 'earnings':
        default:
          return (b.total_earnings || 0) - (a.total_earnings || 0);
      }
    });
  }, [users, rankingCriteria]);

  const topThree = sortedUsers.slice(0, 3);
  const rest = sortedUsers.slice(3);

  const getRankColor = (rank) => {
    if (rank === 0) return 'border-yellow-400 bg-yellow-900/50 shadow-yellow-500/30';
    if (rank === 1) return 'border-gray-400 bg-gray-800/50 shadow-gray-400/20';
    if (rank === 2) return 'border-orange-600 bg-orange-900/50 shadow-orange-600/20';
    return 'border-gray-700 bg-gray-900/50';
  };

  const getRankIcon = (rank) => {
    if (rank === 0) return <Crown className="w-8 h-8 text-yellow-400" />;
    if (rank === 1) return <Award className="w-8 h-8 text-gray-300" />;
    if (rank === 2) return <Star className="w-8 h-8 text-orange-500" />;
    return <Trophy className="w-6 h-6 text-purple-400" />;
  };

  const renderValue = (user) => {
    switch (rankingCriteria) {
      case 'level':
        return `Level ${user.level || 1}`;
      case 'rank':
        return user.current_rank || 'Unranked';
      case 'earnings':
      default:
        return `₹${(user.total_earnings || 0).toLocaleString()}`;
    }
  };
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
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
            <span className="gaming-gradient">Hall of Fame</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Discover the legends of Battle Arena Pro. See who is dominating the charts.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center gap-2 md:gap-4 mb-10 p-2 bg-gray-800/50 border border-gray-700 rounded-xl"
        >
          <Button 
            onClick={() => setRankingCriteria('earnings')} 
            className={`flex-1 transition-all ${rankingCriteria === 'earnings' ? 'bg-purple-600 text-white' : 'bg-transparent text-gray-400 hover:text-white hover:bg-gray-700'}`}
          >
            By Winnings
          </Button>
          <Button 
            onClick={() => setRankingCriteria('level')}
            className={`flex-1 transition-all ${rankingCriteria === 'level' ? 'bg-purple-600 text-white' : 'bg-transparent text-gray-400 hover:text-white hover:bg-gray-700'}`}
          >
            By Level
          </Button>
          <Button 
            onClick={() => setRankingCriteria('rank')}
            className={`flex-1 transition-all ${rankingCriteria === 'rank' ? 'bg-purple-600 text-white' : 'bg-transparent text-gray-400 hover:text-white hover:bg-gray-700'}`}
          >
            By Rank
          </Button>
        </motion.div>

        {loading ? (
           <div className="space-y-4">
             {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-800 rounded-lg animate-pulse"></div>
             ))}
           </div>
        ) : (
          <>
            {/* Top 3 Players */}
            {topThree.length > 0 && (
                <motion.div 
                    className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                {topThree.map((user, index) => (
                    <motion.div
                    key={user.id}
                    variants={itemVariants}
                    className={`relative p-6 rounded-2xl border-2 text-center shadow-2xl ${getRankColor(index)}`}
                    >
                    <div className="absolute top-4 right-4">{getRankIcon(index)}</div>
                    <img 
                        src={user.avatar_url || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.gaming_username}`}
                        alt="avatar" 
                        className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-gray-600 object-cover"
                    />
                    <h3 className="text-xl font-bold text-white truncate">{user.gaming_username}</h3>
                    <p className="text-lg font-semibold text-purple-300">{renderValue(user)}</p>
                    </motion.div>
                ))}
                </motion.div>
            )}

            {/* Rest of the players */}
            {rest.length > 0 && (
                <motion.div 
                    className="space-y-3"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                {rest.map((user, index) => (
                    <motion.div 
                        key={user.id}
                        variants={itemVariants}
                        className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-lg p-4 flex items-center gap-4 hover:border-purple-500/50 transition-all duration-300"
                    >
                        <div className="text-lg font-bold text-gray-400 w-8 text-center">{index + 4}</div>
                        <img 
                        src={user.avatar_url || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.gaming_username}`} 
                        alt="avatar" 
                        className="w-10 h-10 rounded-full object-cover"
                        />
                        <p className="font-semibold text-white flex-1 truncate">{user.gaming_username}</p>
                        <p className="font-bold text-purple-300 text-right">{renderValue(user)}</p>
                    </motion.div>
                ))}
                </motion.div>
            )}

            {users.length === 0 && (
                <div className="text-center py-20">
                    <Users className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-400">No Players Found</h3>
                    <p className="text-gray-500">Looks like the arena is empty. Be the first to join!</p>
                </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
