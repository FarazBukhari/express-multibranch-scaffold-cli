
import express from 'express'; import dotenv from 'dotenv'; import pinoHttp from 'pino-http'; import http from 'node:http'; import { Server as IOServer } from 'socket.io'; import { loadModules } from './modules/_loader.js';
dotenv.config(); const app = express(); app.use(express.json()); app.use(pinoHttp({ level: process.env.LOG_LEVEL || 'info' }));
const server = http.createServer(app); const io = new IOServer(server, {}); app.set('io', io);
await loadModules(app);
const port = Number(process.env.PORT || 3000); server.listen(port,'0.0.0.0',()=>console.log('Express listening on',port));
