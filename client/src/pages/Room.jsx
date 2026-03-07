import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { socket } from '../services/socket';
import ChatMessage from '../components/ChatMessage';
import Timer from '../components/Timer';
import { Send, Users, ArrowLeft, ThumbsUp } from 'lucide-react';
import clsx from 'clsx';


export default function Room() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [topic, setTopic] = useState('Loading...');
  const [description, setDescription] = useState('');
  const [currentMood, setCurrentMood] = useState('Neutral');
  const [topicCategory, setTopicCategory] = useState('General');
  const [suggestedPrompt, setSuggestedPrompt] = useState(null);
  const [emotionScore, setEmotionScore] = useState(50);
  const [remainingTime, setRemainingTime] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [votes, setVotes] = useState(0);
  const [requiredVotes, setRequiredVotes] = useState(1);
  const [voteCasted, setVoteCasted] = useState(false);
  const [myUsername, setMyUsername] = useState(socket.data?.username || 'You');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Scroll to bottom when messages update
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Need to handle if socket is already connected or reconnects
    socket.emit('join_room', id);

    socket.on('session_created', (data) => {
       setMyUsername(data.username);
    });

    socket.on('room_history', (data) => {
      setTopic(data.topic);
      setDescription(data.description);
      setCurrentMood(data.currentMood || 'Neutral');
      setTopicCategory(data.topicCategory || 'General');
      setSuggestedPrompt(data.suggestedPrompt || null);
      if (typeof data.emotionScore === 'number') setEmotionScore(data.emotionScore);
      setMessages(data.messages);
      setRemainingTime(data.remainingTime);
      setUserCount(data.userCount);
      setVotes(0); // reset locally
      setRequiredVotes(Math.ceil(data.userCount / 2));
    });

    socket.on('ai_state_update', (data) => {
      if (data.topic) setTopic(data.topic);
      if (data.mood) setCurrentMood(data.mood);
      if (data.category) setTopicCategory(data.category);
      if (data.suggestedPrompt) setSuggestedPrompt(data.suggestedPrompt);
      if (typeof data.emotionScore === 'number') setEmotionScore(data.emotionScore);
    });

    socket.on('receive_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    socket.on('user_count_update', ({ count }) => {
      setUserCount(count);
      setRequiredVotes(Math.ceil(count / 2));
    });

    socket.on('timer_update', ({ remainingTime }) => {
      setRemainingTime(remainingTime);
    });

    socket.on('vote_update', ({ votes, requiredVotes }) => {
      setVotes(votes);
      setRequiredVotes(requiredVotes);
      if (votes === 0) setVoteCasted(false); // reset if extended
    });

    socket.on('vote_started', ({ message }) => {
      // Receive backend alert that 3m vote triggered
      setMessages(prev => [...prev, {
        username: 'System',
        message: message,
        timestamp: Date.now(),
        isSystem: true
      }]);
    });

    socket.on('room_closed', () => {
      alert("This room has closed.");
      navigate('/');
    });

    socket.on('error', (err) => {
      alert(err);
      navigate('/');
    });

    return () => {
      // Disconnect handled by backend on socket leave/destroy, 
      // but we should manually leave if navigating away
      // For a quick fix, letting React unmount and a socket disconnect/reconnect clears room state,
      // but explicitly emitting 'leave_room' is better architecture... Actually, the socket doesn't have leave API locally yet.
      // We can just trust socket disconnect on refresh or navigate. 
      // Add manual leave if we want real clean up without connection drop.
      
      socket.off('room_history');
      socket.off('receive_message');
      socket.off('user_count_update');
      socket.off('timer_update');
      socket.off('vote_update');
      socket.off('ai_state_update');
      socket.off('room_closed');
      socket.off('error');
    };
  }, [id, navigate]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      socket.emit('send_message', { roomId: id, message: inputValue.trim() });
      setInputValue('');
    }
  };

  const handleVote = () => {
    setVoteCasted(!voteCasted);
    socket.emit('vote_extend', id);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] w-full max-w-4xl mx-auto rounded-xl border border-border glass overflow-hidden mt-4 shadow-xl">
      
      {/* Header */}
      <div className="flex flex-col p-4 border-b border-border/50 bg-card/50 gap-4">
        {/* Top Header Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-start gap-3 w-full sm:w-auto overflow-hidden">
            <button 
              onClick={() => navigate('/')}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors shrink-0 mt-0.5"
            >
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </button>
            <div className="flex-1 min-w-0">
               <div className="flex items-center gap-2 mb-1">
                 <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                   {topicCategory}
                 </span>
                 <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
                   Mood: {currentMood}
                 </span>
               </div>
               <h2 className="text-xl font-bold line-clamp-1">{topic}</h2>
               {description && (
                 <p className="text-sm text-muted-foreground line-clamp-1 mt-0.5">{description}</p>
               )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm w-full sm:w-auto justify-between sm:justify-end shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{userCount}</span>
            </div>
          
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <Timer remainingSeconds={remainingTime} />
          </div>

          { remainingTime <= 180 && (
            <button 
              onClick={handleVote}
              className={clsx(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all",
                voteCasted 
                  ? "bg-green-500/20 border-green-500/50 text-green-400" 
                  : "bg-white/5 border-white/10 hover:bg-white/10 animate-pulse border-primary/50 text-primary-foreground"
              )}
              title="Vote to extend timer by 10m"
            >
              <ThumbsUp className="w-4 h-4" />
              <span className="font-medium">{votes}/{requiredVotes}</span>
            </button>
          )}
        </div>
        </div>

        {/* AI Mood Meter Row */}
        <div className="w-full mt-2 pt-3 border-t border-border/30 flex items-center justify-between gap-4">
          <span className="text-xs flex items-center gap-1.5 text-muted-foreground uppercase font-semibold tracking-wider whitespace-nowrap">
            Emotional Positivity
          </span>
          <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
            <div 
              className={clsx(
                "absolute top-0 left-0 h-full transition-all duration-1000",
                 emotionScore >= 65
                   ? "bg-gradient-to-r from-emerald-500 to-teal-400"  // Positive vibes
                   : emotionScore <= 35
                   ? "bg-gradient-to-r from-orange-500 to-red-500" // Angry/Sad vibes
                   : "bg-gradient-to-r from-blue-500/50 to-blue-400/50" // Neutral vibes
              )}
              style={{ width: `${Math.max(5, Math.min(100, emotionScore))}%`}}
            ></div>
          </div>
          <span className="text-xs font-bold text-muted-foreground w-8 text-right">
             {emotionScore}%
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <ChatMessage 
            key={idx} 
            message={msg} 
            isOwnMessage={msg.username === myUsername || (myUsername === 'You' && !msg.isSystem && msg.username === socket.data?.username)} 
          />
        ))}
        {messages.length === 0 && (
          <div className="h-full flex items-center justify-center text-muted-foreground/60 text-sm">
            Be the first to speak...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border/50 bg-card/30">
        <form 
          onSubmit={sendMessage}
          className="relative object-bottom flex items-center bg-background rounded-xl border border-border focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all shadow-inner"
        >
          <input
            type="text"
            className="flex-1 bg-transparent px-4 py-3 outline-none placeholder:text-muted-foreground/50"
            placeholder="Type a message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            autoComplete="off"
            maxLength={500}
          />
          <div className="pr-2">
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="p-2 rounded-lg bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
