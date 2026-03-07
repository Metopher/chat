import { useEffect, useState } from 'react';
import { socket } from '../services/socket';
import RoomCard from '../components/RoomCard';
import { Sparkles } from 'lucide-react';

export default function Home() {
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    socket.emit('join_home');

    socket.on('rooms_list', (data) => {
      setRooms(data);
    });

    return () => {
      socket.emit('leave_home');
      socket.off('rooms_list');
    };
  }, []);

  return (
    <div className="w-full flex-1 flex flex-col pt-8 animate-in fade-in duration-500">
      
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4 ring-1 ring-primary/30">
          <Sparkles className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">
          Trending <span className="text-primary">AI</span> Topics
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          Join anonymous, temporary chat rooms generated dynamically by artificial intelligence. 
          Discussions vanish into the void when time runs out.
        </p>
      </div>

      {rooms.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-muted-foreground flex-col gap-4 min-h-[40vh]">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p>AI is generating new topics...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-12 w-full max-w-6xl mx-auto">
          {rooms.slice(0, 3).map(room => (
             <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}

    </div>
  );
}
