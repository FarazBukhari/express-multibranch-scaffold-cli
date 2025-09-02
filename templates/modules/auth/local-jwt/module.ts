
import type { Express } from 'express'; import mongoose,{Schema,model} from 'mongoose'; import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken';
export const name='auth-local-jwt'; export const enabled=(env)=>!!env.MONGODB_URI && !!env.JWT_SECRET;
const UserSchema=new Schema({ email:{type:String,unique:true,required:true}, passwordHash:{type:String,required:true}, roles:{type:[String],default:[]}},{timestamps:true});
const User=mongoose.models.User||model('User',UserSchema);
function signAccessToken(p){ return jwt.sign(p, process.env.JWT_SECRET!, { expiresIn: process.env.ACCESS_TOKEN_TTL || '900s' }); }
function signRefreshToken(p){ return jwt.sign(p, process.env.JWT_SECRET!, { expiresIn: process.env.REFRESH_TOKEN_TTL || '7d' }); }
export async function register(app:Express){
  if(mongoose.connection.readyState===0) throw new Error('MongoDB not connected (enable db/mongodb-mongoose)');
  app.post('/v1/auth/register', async (req,res)=>{ const {email,password}=req.body; const existing=await User.findOne({email}); if(existing) return res.status(409).json({error:'email_taken'}); const passwordHash=await bcrypt.hash(password,10); await User.create({email,passwordHash}); res.json({ok:true}); });
  app.post('/v1/auth/login', async (req,res)=>{ const {email,password}=req.body; const user=await User.findOne({email}); if(!user) return res.status(401).json({error:'invalid_credentials'}); const ok=await bcrypt.compare(password,user.passwordHash); if(!ok) return res.status(401).json({error:'invalid_credentials'}); const access=signAccessToken({sub:String(user._id),roles:user.roles}); const refresh=signRefreshToken({sub:String(user._id)}); res.json({access,refresh}); });
}
