import { io } from 'socket.io-client';

const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
const socket = io(`http://${host}:3001`, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1500,
  timeout: 3000
});

export default socket;
