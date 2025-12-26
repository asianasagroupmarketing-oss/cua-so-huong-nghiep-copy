import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Phone, Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react';

export default function CallModal({ callInfo, onEndCall, onAcceptCall, onDeclineCall }) {
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  useEffect(() => {
    let timer;
    if (callInfo.status === 'active') {
      timer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [callInfo.status]);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  if (!callInfo.show) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-lg z-[102] flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 50 }}
          className="bg-gray-900/80 border border-purple-500/50 rounded-2xl w-full max-w-md text-white p-8 text-center"
        >
          <div className="relative mb-6">
            <img 
              src={callInfo.user.avatar_url || `https://api.dicebear.com/7.x/adventurer/svg?seed=${callInfo.user.gaming_username}`} 
              alt="avatar" 
              className="w-32 h-32 rounded-full mx-auto border-4 border-purple-500 shadow-lg shadow-purple-500/30"
            />
            {callInfo.status === 'incoming' && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-32 h-32 rounded-full bg-green-500/30 animate-ping"></div>
                </div>
            )}
          </div>

          <h2 className="text-3xl font-bold mb-2">{callInfo.user.gaming_username}</h2>
          
          {callInfo.status === 'incoming' && (
            <>
              <p className="text-purple-300 mb-8">Incoming {callInfo.type} Call...</p>
              <div className="flex justify-center gap-6">
                <Button onClick={onDeclineCall} variant="destructive" size="lg" className="rounded-full w-20 h-20">
                  <PhoneOff className="w-8 h-8" />
                </Button>
                <Button onClick={onAcceptCall} size="lg" className="bg-green-600 hover:bg-green-700 rounded-full w-20 h-20">
                  <Phone className="w-8 h-8" />
                </Button>
              </div>
            </>
          )}

          {callInfo.status === 'active' && (
            <>
                {/* This is a placeholder for the video streams */}
                <div className="relative aspect-video bg-black rounded-lg my-4 flex items-center justify-center">
                    <p className="text-gray-500">Video call UI placeholder</p>
                </div>
                <p className="text-2xl font-mono mb-8">{formatDuration(callDuration)}</p>
                <div className="flex justify-center gap-6">
                    <Button onClick={() => setIsMuted(!isMuted)} variant="outline" className="bg-white/10 rounded-full w-16 h-16">
                    {isMuted ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                    </Button>
                    {callInfo.type === 'video' && (
                    <Button onClick={() => setIsCameraOff(!isCameraOff)} variant="outline" className="bg-white/10 rounded-full w-16 h-16">
                        {isCameraOff ? <VideoOff className="w-7 h-7" /> : <Video className="w-7 h-7" />}
                    </Button>
                    )}
                    <Button onClick={onEndCall} variant="destructive" size="lg" className="rounded-full w-16 h-16">
                    <PhoneOff className="w-7 h-7" />
                    </Button>
                </div>
            </>
          )}

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}