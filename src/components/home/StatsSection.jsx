import React from 'react';
import { Trophy, Users, IndianRupee, Crown, Flame, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StatsSection() {
  const stats = [
    {
      icon: Users,
      label: "Active Warriors",
      value: "15,000+",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      borderColor: "border-purple-500/30"
    },
    {
      icon: Trophy,
      label: "Epic Tournaments",
      value: "750+",
      color: "text-cyan-500", 
      bgColor: "bg-cyan-500/10",
      borderColor: "border-cyan-500/30"
    },
    {
      icon: IndianRupee,
      label: "Total Prize Pool",
      value: "₹1CR+",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/30"
    },
    {
      icon: Crown,
      label: "Champions Created",
      value: "2,500+",
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
      borderColor: "border-yellow-500/30"
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-gray-900/80 via-black/50 to-gray-900/80 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          className="absolute top-10 left-10 w-32 h-32 bg-purple-600 rounded-full blur-2xl opacity-10"
          animate={{ scale: [1, 1.5, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 15, repeat: Infinity }}
        />
        <motion.div 
          className="absolute bottom-10 right-10 w-40 h-40 bg-cyan-600 rounded-full blur-2xl opacity-10"
          animate={{ scale: [1.2, 1, 1.2], rotate: [360, 0, 360] }}
          transition={{ duration: 20, repeat: Infinity }}
        />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="flex justify-center mb-6">
            <motion.div
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            >
              <Flame className="w-16 h-16 text-orange-500" />
            </motion.div>
          </div>
          <h2 className="text-4xl md:text-5xl font-black mb-6">
            Platform <span className="gaming-gradient">Dominance</span>
          </h2>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto leading-relaxed">
            Join the revolution that's transforming competitive gaming in India. 
            Our platform has created legends and millionaires.
          </p>
        </motion.div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.05, y: -10 }}
              transition={{ 
                duration: 0.6, 
                delay: index * 0.1,
                type: "spring",
                stiffness: 300
              }}
              viewport={{ once: true }}
              className={`text-center bg-white/5 backdrop-blur-xl rounded-3xl p-8 border ${stat.borderColor} hover:bg-white/10 transition-all duration-500 relative overflow-hidden group`}
            >
              {/* Hover Effect */}
              <div className={`absolute inset-0 ${stat.bgColor} opacity-0 group-hover:opacity-20 transition-opacity duration-500`}></div>
              
              <motion.div 
                className={`inline-flex items-center justify-center w-20 h-20 ${stat.bgColor} rounded-3xl mb-6 relative z-10`}
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <stat.icon className={`h-10 w-10 ${stat.color}`} />
                
                {/* Glow effect */}
                <div className={`absolute inset-0 ${stat.bgColor} rounded-3xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-500`}></div>
              </motion.div>
              
              <motion.div 
                className={`text-3xl md:text-4xl font-black ${stat.color} mb-3 relative z-10`}
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8, delay: index * 0.1 + 0.3, type: "spring" }}
                viewport={{ once: true }}
              >
                {stat.value}
              </motion.div>
              
              <div className="text-gray-300 font-bold text-lg relative z-10">
                {stat.label}
              </div>

              {/* Decorative elements */}
              <div className="absolute top-4 right-4 opacity-20">
                <Star className={`w-6 h-6 ${stat.color}`} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Additional CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <motion.div
            animate={{ 
              boxShadow: [
                '0 0 20px rgba(168, 85, 247, 0.3)',
                '0 0 40px rgba(168, 85, 247, 0.5)',
                '0 0 20px rgba(168, 85, 247, 0.3)'
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-block p-1 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-600"
          >
            <div className="bg-black rounded-xl px-8 py-4">
              <p className="text-xl font-bold text-white">
                🔥 <span className="gaming-gradient">Ready to dominate?</span> Your legend starts here! 🔥
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}