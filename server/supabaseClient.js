import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.warn("⚠️ Warning: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing from server/.env. Chats will not be saved correctly.");
}

// Service role key is needed to bypass RLS when deleting rooms/messages on the backend after timer expires.
export const supabase = createClient(supabaseUrl || 'http://placeholder.com', supabaseServiceKey || 'placeholder');
