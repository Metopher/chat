import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { socket } from './services/socket';
import { useAuth } from './services/AuthContext';
import Home from './pages/Home';
import Room from './pages/Room';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import Header from './components/Header'; // We'll add a header for global identity

function App() {
  const { session, profile, loading } = useAuth();
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    function onConnect() {
      setIsConnected(true);
      // Once connected, set the user's DB identity
      // It's possible the socket connects before the session resolves from Supabase
      if (profile) {
        socket.emit('set_user_identity', profile);
      }
    }

    function onDisconnect() {
      setIsConnected(false);
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    // If socket is already connected but profile was just loaded, bind it now
    if (socket.connected && profile) {
      socket.emit('set_user_identity', profile);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, [profile]); // re-run if profile is loaded late

  if (loading) {
    return <div className="min-h-screen bg-[#111318] flex items-center justify-center text-white">Loading Auth...</div>;
  }

  return (
    <div className="min-h-screen bg-[#111318] text-[#eef1f6] flex flex-col items-center">
      {/* Dynamic Header */}
      {session && <Header username={profile?.username || 'Loading Profile...'} isConnected={isConnected} />}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl p-4 md:p-8 flex flex-col">
        <Routes>
          <Route path="/auth" element={!session ? <Auth /> : <Navigate to="/" />} />
          <Route path="/" element={session ? <Home username={profile?.username || 'You'} /> : <Navigate to="/auth" />} />
          <Route path="/room/:id" element={session ? <Room /> : <Navigate to="/auth" />} />
          <Route path="/profile" element={session ? <Profile /> : <Navigate to="/auth" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
