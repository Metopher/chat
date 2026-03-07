import { Link } from 'react-router-dom';
import { UserCircle2, Wifi, WifiOff } from 'lucide-react';

export default function Header({ username, isConnected }) {
  return (
    <header className="w-full glass sticky top-0 z-50 px-4 py-3 flex items-center justify-between shadow-md">
      <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/50">
          <span className="text-primary font-bold text-lg">AI</span>
        </div>
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-primary bg-clip-text text-transparent hidden sm:block">
          TempRooms
        </h1>
      </Link>

      <div className="flex items-center gap-4">
        {/* Connection Status */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-card/50 px-3 py-1.5 rounded-full">
          {isConnected ? (
            <>
              <Wifi className="w-4 h-4 text-green-400" />
              <span className="hidden sm:inline">Connected</span>
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4 text-red-400 animate-pulse" />
              <span className="hidden sm:inline">Disconnected</span>
            </>
          )}
        </div>

        {/* User Identity - Now Clickable */}
        <Link to="/profile" className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-full hover:bg-primary/20 transition-colors cursor-pointer">
          <UserCircle2 className="w-5 h-5 text-primary" />
          <span className="font-medium text-sm text-primary-foreground">
            {username || 'Connecting...'}
          </span>
        </Link>
      </div>
    </header>
  );
}
