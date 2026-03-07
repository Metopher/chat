import { io } from 'socket.io-client';

// If deployed, rely on window.location so it works naturally under the same express domain.
const SOCKET_URL = import.meta.env.MODE === 'production' 
  ? window.location.origin 
  : import.meta.env.VITE_BACKEND_URL || 'http://localhost:4005';

export const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true
});
