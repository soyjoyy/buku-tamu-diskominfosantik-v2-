import { spawn } from 'child_process';

console.log('🚀 Menjalankan Server Backend (Socket.IO/Express) dan Frontend (Vite)...');

const server = spawn('node', ['server.js'], { stdio: 'inherit', shell: true });
const vite = spawn('npm', ['run', 'dev:vite'], { stdio: 'inherit', shell: true });

const cleanup = () => {
  try { server.kill(); } catch (e) {}
  try { vite.kill(); } catch (e) {}
  process.exit();
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);
