
import React, { useState, useEffect, useRef } from "react";
import { ChatMessage, User } from "@/entities/all";
import { UploadFile } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, Users, X, Mic, Square, UploadCloud, Star, Search, Phone, Video } from "lucide-react";
import { format, isValid } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import CallModal from "./CallModal";

function UserList({ users, currentUser, onStartCall }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredUsers = users.filter(u =>
    (u.gaming_username || u.full_name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-64 bg-gray-900/50 border-l border-purple-500/30 p-4 flex flex-col user-list-scrollbar">
      <h3 className="text-lg font-bold text-white mb-4">Online Users</h3>
      <div className="relative mb-4">
        <Input
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-gray-800 border-gray-700 text-white pl-9"
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
      </div>
      <ul className="space-y-3 overflow-y-auto flex-1 pr-2">
        {filteredUsers.map((u) => {
          if (u.email === currentUser?.email) return null; // Exclude current user from the list
          return (
            <li key={u.id} className="flex items-center justify-between group">
              <div className="flex items-center gap-3">
                  <img 
                    src={u.avatar_url || `https://api.dicebear.com/7.x/adventurer/svg?seed=${u.gaming_username}`} 
                    alt="avatar" 
                    className="w-8 h-8 rounded-full"
                  />
                  <span className="text-sm text-gray-300">
                    {u.gaming_username || u.full_name}
                  </span>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button size="icon" variant="ghost" className="h-7 w-7 text-green-400 hover:bg-green-500/10" onClick={() => onStartCall(u, 'audio')}>
                  <Phone className="w-4 h-4"/>
                </Button>
                <Button size="icon" variant="ghost" className="h-7 w-7 text-purple-400 hover:bg-purple-500/10" onClick={() => onStartCall(u, 'video')}>
                  <Video className="w-4 h-4"/>
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  );
}

export default function GlobalChat() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [user, setUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isMobileUsersVisible, setIsMobileUsersVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const chatInterval = useRef(null);

  const [isRecording, setIsRecording] = useState(false);
  const [audioChunks, setAudioChunks] = useState([]);
  const mediaRecorderRef = useRef(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  const [callInfo, setCallInfo] = useState({ show: false, user: null, type: 'audio', status: 'idle' });

  useEffect(() => {
    loadUser();
  }, []);

  const loadAllUsers = async () => {
    try {
      const users = await User.list();
      setAllUsers(users);
    } catch (e) {
      console.error("Could not load users.");
      if (user) setAllUsers([user]);
    }
  }

  useEffect(() => {
    if (isOpen && user) {
      loadMessages();
      loadAllUsers();
      chatInterval.current = setInterval(() => {
        loadMessages();
        loadAllUsers();
      }, 5000);
    } else {
      clearInterval(chatInterval.current);
    }
    return () => clearInterval(chatInterval.current);
  }, [isOpen, user]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const loadUser = async () => {
    try {
      setUser(await User.me());
    } catch (error) {
      setUser(null);
    }
  };

  const loadMessages = async () => {
    try {
      const chatMessages = await ChatMessage.filter({ is_global: true }, "-created_date", 50);
      setMessages(chatMessages.reverse());
    } catch (error) {
      console.error("Error loading messages:", error);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (window.confirm("Are you sure you want to delete this message?")) {
      try {
        await ChatMessage.delete(messageId);
        loadMessages(); // Refresh messages after deletion
      } catch (error) {
        console.error("Failed to delete message:", error);
        alert("You do not have permission to delete this message.");
      }
    }
  };
  
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || loading) return;
    setLoading(true);
    try {
      await ChatMessage.create({
        user_email: user.email,
        username: user.gaming_username || user.full_name,
        message: newMessage.trim(),
        is_global: true
      });
      setNewMessage("");
      await loadMessages();
    } catch (error) {
      alert("Failed to send message");
    }
    setLoading(false);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const options = { mimeType: 'audio/webm;codecs=opus' };
      mediaRecorderRef.current = new MediaRecorder(stream, options);

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          setAudioChunks((prev) => [...prev, event.data]);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], "voice-message.webm", { type: "audio/webm" });
        setAudioChunks([]);
        
        setUploadingAudio(true);
        try {
          const { file_url } = await UploadFile({ file: audioFile });
          await ChatMessage.create({
            user_email: user.email,
            username: user.gaming_username || user.full_name,
            is_global: true,
            audio_url: file_url
          });
          await loadMessages();
        } catch (error) {
          console.error("Error uploading audio:", error);
          alert("Failed to upload voice message.");
        }
        setUploadingAudio(false);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or not supported. Please allow microphone access in your browser settings.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleLogin = async () => {
    await User.loginWithRedirect(window.location.href);
  };

  const handleStartCall = (targetUser, type) => {
    setCallInfo({ show: true, user: targetUser, type: type, status: 'outgoing' }); // Changed status to 'outgoing' for initiating call
  };
  
  const handleAcceptCall = () => {
    setCallInfo(prev => ({ ...prev, status: 'active' }));
  };

  const handleEndCall = () => {
    setCallInfo({ show: false, user: null, type: 'audio', status: 'idle' });
  };
  
  const handleDeclineCall = () => {
    setCallInfo({ show: false, user: null, type: 'audio', status: 'idle' });
  };


  return (
    <>
      <style>{`
        .chat-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .chat-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .chat-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(192, 132, 252, 0.5);
          border-radius: 20px;
          border: 3px solid transparent;
        }
        .user-list-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .user-list-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .user-list-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(132, 204, 22, 0.5);
          border-radius: 20px;
          border: 3px solid transparent;
        }
        .message-bubble {
          box-shadow: 0 0 15px rgba(168, 85, 247, 0.2), 0 0 5px rgba(168, 85, 247, 0.1);
        }
      `}</style>
      
      <CallModal 
        callInfo={callInfo} 
        onEndCall={handleEndCall} 
        onAcceptCall={handleAcceptCall}
        onDeclineCall={handleDeclineCall}
      />

      {!isOpen && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="fixed bottom-4 right-4 z-[100]"
        >
          <Button
            onClick={() => setIsOpen(true)}
            className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white rounded-full p-4 shadow-lg shadow-purple-500/30 h-16 w-16"
          >
            <MessageSquare className="w-8 h-8" />
          </Button>
        </motion.div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[101] flex items-center justify-center p-0 md:p-4"
          >
            <Card className="w-full h-full md:max-w-6xl md:h-[90vh] bg-gray-900/80 border-purple-500/50 flex flex-row overflow-hidden">
              {/* Main Chat Panel */}
              <div className={`flex-1 flex flex-col ${isMobileUsersVisible ? 'hidden sm:flex' : 'flex'}`}>
                <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-purple-500/30">
                  <CardTitle className="text-white flex items-center gap-2">
                    <MessageSquare className="w-6 h-6 text-purple-400" />
                    Global Chat
                    <Badge variant="outline" className="text-purple-300 border-purple-400">
                      <Users className="w-3 h-3 mr-1" />
                      Live
                    </Badge>
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setIsMobileUsersVisible(true)}
                        className="text-gray-400 hover:text-white sm:hidden"
                      >
                      <Users className="w-6 h-6" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setIsOpen(false)}
                      className="text-gray-400 hover:text-white"
                    >
                      <X className="w-6 h-6" />
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="p-0 flex-1 flex flex-col overflow-hidden">
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 chat-scrollbar pr-2">
                    {messages.map((msg) => {
                       const messageUser = allUsers.find(u => u.email === msg.user_email);
                       const isAdmin = messageUser?.role === 'admin';
                       return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex flex-col space-y-1 group ${ msg.user_email === user?.email ? 'items-end' : 'items-start' }`}
                      >
                        <div className={`max-w-[70%] rounded-2xl p-3 shadow-md message-bubble relative ${
                            msg.user_email === user?.email 
                              ? 'bg-gradient-to-br from-purple-600 to-cyan-600 text-white' 
                              : 'bg-gray-800 text-gray-200'
                          }`}>
                          <div className="font-semibold text-xs mb-1 opacity-80 flex items-center gap-1">
                            {isAdmin && <Star className="w-3 h-3 text-yellow-400" />}
                            {msg.username}
                          </div>
                          {msg.audio_url ? (
                              <audio controls src={msg.audio_url} className="w-full max-w-[250px] h-10">
                                  Your browser does not support the audio element.
                              </audio>
                          ) : (
                              <p className="break-words text-sm">{msg.message}</p>
                          )}
                          {user?.role === 'admin' && (
                              <Button 
                                variant="destructive" 
                                size="icon" 
                                className="absolute -top-2 -right-2 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => handleDeleteMessage(msg.id)}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 px-1">
                          {isValid(new Date(msg.created_date)) ? format(new Date(msg.created_date), "p") : ""}
                        </div>
                      </motion.div>
                    )})}
                    <div ref={messagesEndRef} />
                  </div>

                  <div className="border-t border-purple-500/30 p-4">
                    {user ? (
                      isRecording ? (
                        <div className="flex items-center justify-between w-full p-2 bg-red-900/50 rounded-lg">
                          <div className="flex items-center gap-2 text-red-300">
                            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                            Recording...
                          </div>
                          <Button size="icon" variant="destructive" onClick={stopRecording}>
                            <Square className="w-5 h-5" />
                          </Button>
                        </div>
                      ) : uploadingAudio ? (
                        <div className="flex items-center justify-center gap-2 text-blue-300">
                          <UploadCloud className="w-5 h-5 animate-pulse" />
                          Uploading voice message...
                        </div>
                      ) : (
                        <form onSubmit={handleSendMessage} className="flex gap-2">
                          <Input
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="bg-gray-800 border-gray-700 text-white flex-1"
                            disabled={loading}
                          />
                          <Button type="submit" size="icon" disabled={!newMessage.trim() || loading} className="bg-purple-600 hover:bg-purple-700">
                            <Send className="w-5 h-5" />
                          </Button>
                          <Button
                              type="button"
                              size="icon"
                              onMouseDown={startRecording}
                              onMouseUp={stopRecording}
                              onTouchStart={startRecording}
                              onTouchEnd={stopRecording}
                              className="bg-blue-600 hover:bg-blue-700"
                          >
                            <Mic className="w-5 h-5" />
                          </Button>
                        </form>
                      )
                    ) : (
                      <Button onClick={handleLogin} className="w-full bg-purple-600 hover:bg-purple-700">
                        Login to Chat
                      </Button>
                    )}
                  </div>
                </CardContent>
              </div>
              {/* Desktop User List */}
              <div className="hidden sm:flex">
                 <UserList users={allUsers} currentUser={user} onStartCall={handleStartCall} />
              </div>
              {/* Mobile User List */}
              {isMobileUsersVisible && (
                  <div className="absolute inset-0 bg-gray-900 z-10 flex flex-col sm:hidden">
                       <div className="p-4 border-b border-purple-500/30 flex justify-end">
                           <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => setIsMobileUsersVisible(false)}
                              className="text-gray-400 hover:text-white"
                            >
                              <X className="w-6 h-6" />
                            </Button>
                       </div>
                       <UserList users={allUsers} currentUser={user} onStartCall={handleStartCall} />
                  </div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
