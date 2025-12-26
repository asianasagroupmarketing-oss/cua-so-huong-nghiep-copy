
import React, { useState, useEffect } from "react";
import { LiveStream } from "@/entities/LiveStream";
import StreamCard from "@/components/streams/StreamCard";
import { Radio, WifiOff } from "lucide-react";
import { motion } from "framer-motion";

export default function LiveStreamsPage() {
  const [liveStreams, setLiveStreams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLiveStreams = async () => {
      setLoading(true);
      try {
        const streams = await LiveStream.filter({ is_live: true }, "-created_date");
        setLiveStreams(streams);
      } catch (error) {
        console.error("Failed to fetch live streams:", error);
      }
      setLoading(false);
    };

    fetchLiveStreams();
    // Removed the auto-refresh interval to prevent stream interruption
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-6">
            <div className="relative">
              <Radio className="w-20 h-20 text-red-500 animate-pulse" />
              <div className="absolute inset-0 bg-red-500 blur-2xl opacity-30"></div>
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            <span className="gaming-gradient">Live Streams</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Watch the best players from our community streaming live right now.
          </p>
        </motion.div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-800 rounded-xl animate-pulse">
                <div className="w-full aspect-video bg-gray-700 rounded-t-xl"></div>
                <div className="p-4">
                  <div className="h-6 bg-gray-700 rounded mb-3 w-3/4"></div>
                  <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : liveStreams.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-8">
            {liveStreams.map((stream, index) => (
              <motion.div
                key={stream.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <StreamCard stream={stream} />
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <WifiOff className="h-20 w-20 text-gray-600 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-gray-300 mb-2">No One is Live Right Now</h3>
            <p className="text-gray-500">Check back later or go live from your profile to be featured here!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
