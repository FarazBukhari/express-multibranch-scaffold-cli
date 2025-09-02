
import type { Express } from 'express';
import mongoose from 'mongoose'; export const name='db-mongodb-mongoose';
export const enabled=(env:NodeJS.ProcessEnv)=>!!env.MONGODB_URI;
export async function register(app:Express){ const uri=process.env.MONGODB_URI!; if(mongoose.connection.readyState===0){ await mongoose.connect(uri); console.log('Connected to MongoDB'); } app.get('/v1/db/status',(_req,res)=>res.json({state:mongoose.connection.readyState})); }
