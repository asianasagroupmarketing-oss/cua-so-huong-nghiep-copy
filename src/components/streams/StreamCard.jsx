
import React from "react";
import { User, Radio } from "lucide-react";

export default function StreamCard({ stream }) {
  const getEmbedUrl = (url) => {
    if (!url) return null;

    // This regex is designed to capture the video ID from various YouTube URL formats.
    // Fixed: changed [a-z-0-9_-] to [a-zA-Z0-9_-] to correctly match uppercase letters in video IDs.
    const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|live)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(youtubeRegex);
    const videoId = match ? match[1] : null;

    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1`;
    }
    
    // Return null if no valid YouTube ID is found
    return null;
  };

  const embedUrl = getEmbedUrl(stream.stream_url);

  return (
    <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 hover:border-purple-500/50 transition-all duration-300 shadow-lg hover:shadow-purple-500/20">
      <div className="relative aspect-video bg-black">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={stream.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          ></iframe>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-500">
            Unsupported or invalid stream URL
          </div>
        )}
         <div className="absolute top-3 left-3 bg-red-600 text-white px-3 py-1 rounded-md text-sm font-bold flex items-center gap-2">
            <Radio className="w-4 h-4 animate-pulse" />
            LIVE
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold text-white truncate">{stream.title}</h3>
        {stream.description && (
            <p className="text-sm text-gray-400 mt-2 line-clamp-2">{stream.description}</p>
        )}
        <p className="text-sm text-gray-400 flex items-center gap-2 mt-2">
          <User className="w-4 h-4 text-cyan-400" />
          {stream.username}
        </p>
      </div>
    </div>
  );
}
