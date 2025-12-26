import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Trophy, 
  Users, 
  Calendar, 
  IndianRupee, 
  Clock,
  Zap,
  KeyRound,
  Swords,
  Target,
  Crown,
  Gamepad2
} from 'lucide-react';
import { format, isValid } from 'date-fns';

export default function TournamentCard({ tournament, timeUntil }) {
  const gradients = [
    'from-purple-600 to-pink-600',
    'from-cyan-600 to-blue-600', 
    'from-orange-600 to-red-600',
    'from-green-600 to-teal-600',
    'from-yellow-600 to-orange-600',
    'from-indigo-600 to-purple-600'
  ];
  
  const gradient = gradients[tournament.id?.charCodeAt(0) % gradients.length] || gradients[0];

  const getModeIcon = (mode) => {
    switch(mode) {
      case 'solo': return Users;
      case 'duo': return Users;
      case 'squad': return Users;
      case '1vs1': return Swords;
      case '1vs4': return Target;
      case 'clash_squad': return Crown;
      case 'battle_royale': return Trophy;
      default: return Gamepad2;
    }
  };

  const getModeColor = (mode) => {
    switch(mode) {
      case 'solo': return 'text-blue-400 bg-blue-400/10 border-blue-400/30';
      case 'duo': return 'text-green-400 bg-green-400/10 border-green-400/30';
      case 'squad': return 'text-purple-400 bg-purple-400/10 border-purple-400/30';
      case '1vs1': return 'text-red-400 bg-red-400/10 border-red-400/30';
      case '1vs4': return 'text-orange-400 bg-orange-400/10 border-orange-400/30';
      case 'clash_squad': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      case 'battle_royale': return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  const ModeIcon = getModeIcon(tournament.mode);

  // Safely format date with validation
  const formatTournamentDate = (dateTime) => {
    if (!dateTime) return "Date TBA";
    const date = new Date(dateTime);
    if (!isValid(date)) return "Invalid Date";
    return format(date, "MMM d, h:mm a");
  };

  return (
    <div className="group relative bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 hover:border-purple-500/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl">
      {/* Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-5 group-hover:opacity-10 transition-opacity duration-500`}></div>
      
      {/* Tournament Image/Banner */}
      <div className="relative h-48 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center overflow-hidden">
        {tournament.banner_image ? (
          <img 
            src={tournament.banner_image} 
            alt={tournament.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
        ) : (
          <div className="text-center">
            <ModeIcon className="h-16 w-16 text-purple-500 mx-auto mb-2" />
            <div className="h-16 w-16 bg-purple-500 rounded-full blur-xl opacity-30 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
          </div>
        )}
        
        {/* Prize Badge */}
        <div className="absolute top-4 right-4">
          <Badge className={`bg-gradient-to-r ${gradient} text-white border-0 px-3 py-1 font-bold`}>
            <IndianRupee className="w-3 h-3 mr-1" />
            ₹{tournament.prize_pool?.toLocaleString() || 0}
          </Badge>
        </div>
        
        {/* Entry Fee Badge */}
        {tournament.entry_fee > 0 && (
          <div className="absolute top-4 left-4">
            <Badge variant="outline" className="bg-black/50 border-gray-600 text-white">
              Entry: ₹{tournament.entry_fee}
            </Badge>
          </div>
        )}
        
        {tournament.entry_fee === 0 && (
          <div className="absolute top-4 left-4">
            <Badge className="bg-green-600 text-white border-0">
              <Zap className="w-3 h-3 mr-1" />
              FREE
            </Badge>
          </div>
        )}

        {/* Room Password Badge - only show for ongoing/completed tournaments */}
        {(tournament.status === 'ongoing' || tournament.status === 'completed') && tournament.room_password && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-black/70 backdrop-blur-sm rounded-lg p-2 text-center border border-yellow-500/50">
              <div className="flex items-center justify-center gap-2 text-yellow-400 text-sm font-semibold">
                <KeyRound className="w-3 h-3" />
                Room Password: {tournament.room_password}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Card Content */}
      <div className="relative p-4 md:p-6 bg-gray-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-lg md:text-xl font-bold text-white group-hover:text-purple-400 transition-colors duration-300 flex-1 truncate">
            {tournament.title}
          </h3>
          <Badge className={`border ${getModeColor(tournament.mode)} text-xs font-medium`}>
            <ModeIcon className="w-3 h-3 mr-1" />
            {tournament.mode?.toUpperCase().replace('_', ' ')}
          </Badge>
        </div>
        
        <p className="text-gray-400 text-sm mb-4 line-clamp-2 h-10">
          {tournament.description}
        </p>
        
        {/* Tournament Details */}
        <div className="space-y-2 mb-5 bg-black/20 p-3 rounded-lg border border-gray-700/50">
          <div className="flex items-center justify-between text-gray-300 text-sm">
            <div className="flex items-center gap-2 text-gray-400 shrink-0">
                <Calendar className="h-4 w-4 text-purple-400" />
                <span>Date</span>
            </div>
            <span className="font-semibold text-white text-right truncate pl-2">{formatTournamentDate(tournament.date_time)}</span>
          </div>
          
          <div className="flex items-center justify-between text-gray-300 text-sm">
             <div className="flex items-center gap-2 text-gray-400 shrink-0">
                <Users className="h-4 w-4 text-cyan-400" />
                <span>Players</span>
            </div>
            <span className="font-semibold text-white text-right truncate pl-2">Max {tournament.max_participants || 0}</span>
          </div>
          
          <div className="flex items-center justify-between text-gray-300 text-sm">
            <div className="flex items-center gap-2 text-gray-400 shrink-0">
                <Clock className="h-4 w-4 text-orange-400" />
                <span>Starts in</span>
            </div>
            <span className="font-semibold text-white text-right truncate pl-2">{timeUntil ? `${timeUntil}` : "Starting soon"}</span>
          </div>
        </div>
        
        {/* Action Button */}
        <Link to={createPageUrl(`Tournament?id=${tournament.id}`)}>
          <Button className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold py-3 rounded-lg transition-all duration-300 glow-purple group-hover:scale-105">
            {tournament.status === 'upcoming' ? 'Join Tournament' : 
             tournament.status === 'ongoing' ? 'View Live Tournament' : 
             'View Results'}
          </Button>
        </Link>
      </div>
    </div>
  );
}