import { Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Timer from './Timer';

export default function RoomCard({ room }) {
  return (
    <div className="group relative bg-card/60 backdrop-blur-md border border-white/5 rounded-3xl p-8 hover:border-primary/40 transition-all duration-500 hover:shadow-[0_0_40px_rgba(100,100,250,0.15)] flex flex-col justify-between overflow-hidden min-h-[320px]">
      
      {/* Decorative abstract shapes */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-10 -mt-10 transition-opacity duration-500 group-hover:bg-primary/20 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-500/5 rounded-full blur-2xl -ml-16 -mb-16 transition-opacity duration-500 group-hover:bg-blue-500/10 pointer-events-none" />

      <div className="relative z-10 flex-1 flex flex-col">
        <div className="inline-flex items-center gap-2 mb-4">
           <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
           <span className="text-xs font-semibold text-green-400 uppercase tracking-wider">Live Now</span>
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-br from-white to-white/70 bg-clip-text text-transparent leading-tight mb-3">
          {room.topic}
        </h2>
        {room.description && (
          <p className="text-base text-muted-foreground/80 leading-relaxed max-w-sm">
            {room.description}
          </p>
        )}
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between mt-8 pt-5 border-t border-white/5 gap-4">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2 text-muted-foreground bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
            <Users className="w-4 h-4 text-primary" />
            <span className="font-medium">{room.userCount}</span>
          </div>
          <div className="bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
            <Timer remainingSeconds={room.remainingTime} />
          </div>
        </div>

        <Link 
          to={`/room/${room.id}`}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground hover:scale-105 active:scale-95 transition-all font-semibold"
          title="Join Session"
        >
          <span>Join Room</span>
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
