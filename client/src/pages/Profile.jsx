import { useState } from 'react';
import { useAuth } from '../services/AuthContext';
import { supabase } from '../services/supabase';
import { LogOut, Save, User as UserIcon } from 'lucide-react';

export default function Profile() {
  const { profile } = useAuth();
  const [description, setDescription] = useState(profile?.description || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    setMessage('');
    
    // Update the description in Supabase
    const { error } = await supabase
      .from('profiles')
      .update({ description })
      .eq('id', profile.id);
      
    if (error) {
      setMessage('Failed to save top secret bio!');
      console.error(error);
    } else {
      setMessage('Bio securely updated!');
    }
    setSaving(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (!profile) {
    return (
      <div className="flex-1 flex justify-center items-center">
        <p className="text-muted-foreground animate-pulse">Loading identity...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto mt-12 animate-in fade-in duration-500">
      
      {/* Header Section */}
      <div className="glass rounded-t-2xl p-8 border-b border-primary/20 bg-card/40 flex flex-col sm:flex-row items-center sm:items-start gap-6 relative overflow-hidden">
        {/* Decorative Background Element */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="w-24 h-24 rounded-full bg-primary/20 border-2 border-primary/50 flex flex-col items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)] z-10 shrink-0">
           <UserIcon className="w-10 h-10 text-primary mb-1" />
        </div>
        
        <div className="text-center sm:text-left z-10 flex-1">
          <p className="text-sm font-semibold tracking-wider text-primary uppercase mb-1 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]">
            Anonymous Identity
          </p>
          <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight break-all">
            {profile.username}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm bg-black/40 inline-block px-3 py-1 rounded-full">
            Your identity is completely randomized.
          </p>
        </div>
      </div>

      {/* Bio Editing Section */}
      <div className="glass rounded-b-2xl p-8 flex flex-col gap-6 relative">
        <div className="flex flex-col gap-2">
          <label htmlFor="bio" className="text-white font-medium text-lg">
            About Me
          </label>
          <p className="text-muted-foreground text-sm">
            Share a little bit about yourself, your hobbies, or what you like to talk about. (Don't reveal your real name!)
          </p>
          <textarea
            id="bio"
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="I love playing Valorant, talking about movies, and procrastinating on homework..."
            className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-y transition-all"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2">
          <div className="flex items-center gap-2">
             <button
                onClick={handleSave}
                disabled={saving || description === profile.description && message === ''}
                className="btn btn-primary flex items-center gap-2 px-6 shadow-[0_0_20px_rgba(59,130,246,0.3)] disabled:opacity-50 disabled:shadow-none"
             >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Bio'}
             </button>
             {message && (
               <span className={`text-sm ${message.includes('Failed') ? 'text-red-400' : 'text-green-400'} animate-in fade-in`}>
                 {message}
               </span>
             )}
          </div>
          
          <button
            onClick={handleLogout}
            className="btn bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 flex items-center gap-2 px-6 w-full sm:w-auto"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

    </div>
  );
}
