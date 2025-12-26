import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User } from "@/entities/User";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, Zap, Star, Target, Play, Crown, Flame } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HeroSection({ user }) {
  const handleLogin = async () => {
    try {
      await User.loginWithRedirect(window.location.href);
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Enhanced Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-black to-cyan-900/20"></div>
      
      {/* Animated floating elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600 rounded-full blur-3xl opacity-10"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 8, repeat: Infinity }} />

        <motion.div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-600 rounded-full blur-3xl opacity-10"
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 10, repeat: Infinity, delay: 2 }} />

        <motion.div
          className="absolute top-1/2 right-1/3 w-60 h-60 bg-orange-600 rounded-full blur-3xl opacity-10"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, 50, 0],
            y: [0, -50, 0]
          }}
          transition={{ duration: 12, repeat: Infinity, delay: 1 }} />

      </div>

      {/* Floating icons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-20 text-purple-500 opacity-30"
          animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}>

          <Trophy className="w-8 h-8" />
        </motion.div>
        <motion.div
          className="absolute top-40 right-32 text-cyan-500 opacity-30"
          animate={{ y: [0, 15, 0], rotate: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, delay: 1 }}>

          <Star className="w-6 h-6" />
        </motion.div>
        <motion.div
          className="absolute bottom-40 left-40 text-orange-500 opacity-30"
          animate={{ y: [0, -25, 0], x: [0, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity, delay: 2 }}>

          <Target className="w-7 h-7" />
        </motion.div>
      </div>
      
      {/* Hero Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Animated Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center mb-8">

          <Badge className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-8 py-3 rounded-full text-lg font-bold border-0 shadow-lg shadow-purple-500/30">
            <Zap className="w-5 h-5 mr-2" />
            India's #1 Free Fire Tournament Platform
          </Badge>
        </motion.div>
        
        {/* Main Headline with enhanced animation */}
        <motion.h1
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl md:text-7xl lg:text-8xl font-black mb-8 leading-tight">

          <motion.span
            className="block text-white mb-2"
            animate={{ textShadow: ['0 0 0px #fff', '0 0 10px #fff', '0 0 0px #fff'] }}
            transition={{ duration: 2, repeat: Infinity }}>

            Battle for
          </motion.span>
          <motion.span
            className="block gaming-gradient relative"
            animate={{
              backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
            }}
            transition={{ duration: 3, repeat: Infinity }}>

            GLORY
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }} />

          </motion.span>
          <span className="block text-white">& Prizes</span>
        </motion.h1>
        
        {/* Enhanced Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-xl md:text-2xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed">

          Join the ultimate Free Fire tournament experience. Compete with India's best players, 
          showcase your skills, and win <span className="text-green-400 font-bold">amazing cash prizes</span>.
        </motion.p>
        
        {/* Enhanced Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-wrap justify-center gap-12 mb-16">

          <motion.div
            className="text-center"
            whileHover={{ scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300 }}>

            <div className="relative mb-3">
              <div className="text-4xl md:text-5xl font-black text-white mb-2">10K+</div>
              <Flame className="absolute -top-2 -right-8 w-8 h-8 text-orange-500 opacity-70" />
            </div>
            <div className="text-gray-400 font-semibold text-lg">Elite Warriors</div>
          </motion.div>
          
          <motion.div
            className="text-center"
            whileHover={{ scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300 }}>

            <div className="relative mb-3">
              <div className="text-4xl md:text-5xl font-black text-purple-400 mb-2">₹50L+</div>
              <Crown className="absolute -top-2 -right-8 w-8 h-8 text-yellow-500 opacity-70" />
            </div>
            <div className="text-gray-400 font-semibold text-lg">Prize Pool</div>
          </motion.div>
          
          <motion.div
            className="text-center"
            whileHover={{ scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300 }}>

            <div className="relative mb-3">
              <div className="text-4xl md:text-5xl font-black text-cyan-400 mb-2">500+</div>
              <Trophy className="absolute -top-2 -right-8 w-8 h-8 text-gold-500 opacity-70" />
            </div>
            <div className="text-gray-400 font-semibold text-lg">Epic Battles</div>
          </motion.div>
        </motion.div>
        
        {/* Enhanced CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex flex-col sm:flex-row gap-8 justify-center items-center mb-16">

          {!user ?
          <>
              <Link to={createPageUrl("Register")}>
                <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}>

                  <Button className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white px-16 py-6 rounded-full text-xl font-bold transition-all duration-300 transform shadow-2xl glow-pulse-animation">
                    <Play className="mr-3 h-6 w-6" />
                    Join the Battle
                  </Button>
                </motion.div>
              </Link>
              <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}>

                <Button
                onClick={handleLogin}
                variant="outline"
                className="border-2 border-gray-600 text-white hover:bg-gray-800 px-16 py-6 rounded-full text-xl font-bold transition-all duration-300 hover:border-purple-500 hover:shadow-lg hover:shadow-purple-500/20">

                  Login
                </Button>
              </motion.div>
            </> :

          <>
              <Link to={createPageUrl("Tournaments")}>
                <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}>

                  <Button className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white px-16 py-6 rounded-full text-xl font-bold transition-all duration-300 transform shadow-2xl glow-pulse-animation">
                    <Target className="mr-3 h-6 w-6" />
                    Join Tournament
                  </Button>
                </motion.div>
              </Link>
              <Link to={createPageUrl("Profile")}>
                <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}>

                  <Button variant="outline" className="border-2 border-gray-600 text-white hover:bg-gray-800 px-16 py-6 rounded-full text-xl font-bold transition-all duration-300 hover:border-purple-500 hover:shadow-lg hover:shadow-purple-500/20">
                    <Star className="mr-3 h-6 w-6" />
                    My Profile
                  </Button>
                </motion.div>
              </Link>
            </>
          }
        </motion.div>
        
        {/* Enhanced Trust Indicators */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="flex flex-wrap justify-center items-center gap-12 text-gray-400 text-lg">

          <motion.div
            className="flex items-center"
            whileHover={{ scale: 1.1, color: '#10b981' }}>

            <div className="w-3 h-3 bg-green-500 rounded-full mr-3 animate-pulse"></div>
            Instant Payouts
          </motion.div>
          <motion.div
            className="flex items-center"
            whileHover={{ scale: 1.1, color: '#8b5cf6' }}>

            <div className="w-3 h-3 bg-purple-500 rounded-full mr-3 animate-pulse"></div>
            24/7 Support
          </motion.div>
          <motion.div
            className="flex items-center"
            whileHover={{ scale: 1.1, color: '#06b6d4' }}>

            <div className="w-3 h-3 bg-cyan-500 rounded-full mr-3 animate-pulse"></div>
            Fair Play Guaranteed
          </motion.div>
        </motion.div>
      </div>
    </section>);

}