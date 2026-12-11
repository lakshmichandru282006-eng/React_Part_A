const express=require("express"),bcrypt=require("bcryptjs"),jwt=require("jsonwebtoken"),User=require("../models/User");
const router=express.Router(),emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
router.post("/register",async(req,res)=>{try{const name=String(req.body.name||"").trim(),email=String(req.body.email||"").trim().toLowerCase(),password=String(req.body.password||"");if(!name||!email||!password)return res.status(400).json({message:"All fields are required"});if(!emailPattern.test(email))return res.status(400).json({message:"Enter a valid email address"});if(password.length<6)return res.status(400).json({message:"Password must contain at least 6 characters"});if(await User.findOne({email}))return res.status(409).json({message:"Email already registered"});const user=await User.create({name,email,password:await bcrypt.hash(password,10),role:"user"});res.status(201).json({message:"Registration successful",user:{id:user._id,name:user.name,email:user.email,role:user.role}})}catch(e){console.error("Register:",e.message);res.status(500).json({message:"Registration failed"})}});
router.post("/login",async(req,res)=>{try{const email=String(req.body.email||"").trim().toLowerCase(),password=String(req.body.password||""),role=req.body.role;if(!email||!password||!["user","admin"].includes(role))return res.status(400).json({message:"Email, password and account type are required"});const user=await User.findOne({email});if(!user||user.role!==role||!(await bcrypt.compare(password,user.password)))return res.status(401).json({message:"Invalid credentials for the selected account type"});const token=jwt.sign({id:user._id.toString(),email:user.email,role:user.role},process.env.JWT_SECRET,{expiresIn:"1h"});res.json({message:"Login successful",token,user:{id:user._id,name:user.name,email:user.email,role:user.role}})}catch(e){console.error("Login:",e.message);res.status(500).json({message:"Login failed"})}});


// React 2-style account profile and password-management features.
function requireAuth(req,res,next){
  const header=req.headers.authorization||"";
  const token=header.startsWith("Bearer ")?header.slice(7):null;
  if(!token)return res.status(401).json({message:"Please log in to continue"});
  try{req.auth=require("jsonwebtoken").verify(token,process.env.JWT_SECRET);next();}
  catch{return res.status(401).json({message:"Your session has expired. Please log in again."});}
}
router.get("/me",requireAuth,async(req,res)=>{try{
  const user=await User.findById(req.auth.id).select("name email role");
  if(!user)return res.status(404).json({message:"User not found"});
  res.json({user});
}catch(e){res.status(500).json({message:"Unable to load profile"});}});
router.put("/profile",requireAuth,async(req,res)=>{try{
  const name=String(req.body.name||"").trim(),email=String(req.body.email||"").trim().toLowerCase();
  if(!name||!email)return res.status(400).json({message:"Name and email are required"});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return res.status(400).json({message:"Please enter a valid email"});
  const duplicate=await User.findOne({email,_id:{$ne:req.auth.id}});
  if(duplicate)return res.status(409).json({message:"That email is already in use"});
  const user=await User.findByIdAndUpdate(req.auth.id,{name,email},{new:true,runValidators:true}).select("name email role");
  if(!user)return res.status(404).json({message:"User not found"});
  res.json({message:"Profile updated successfully",user});
}catch(e){res.status(500).json({message:"Unable to update profile"});}});
router.put("/change-password",requireAuth,async(req,res)=>{try{
  const currentPassword=String(req.body.currentPassword||""),newPassword=String(req.body.newPassword||"");
  if(!currentPassword||!newPassword)return res.status(400).json({message:"Both password fields are required"});
  if(newPassword.length<6)return res.status(400).json({message:"New password must contain at least 6 characters"});
  if(currentPassword===newPassword)return res.status(400).json({message:"New password must be different from the current password"});
  const user=await User.findById(req.auth.id);if(!user)return res.status(404).json({message:"User not found"});
  if(!(await bcrypt.compare(currentPassword,user.password)))return res.status(400).json({message:"Current password is incorrect"});
  user.password=await bcrypt.hash(newPassword,10);await user.save();
  res.json({message:"Password changed successfully. Please log in again."});
}catch(e){res.status(500).json({message:"Unable to change password"});}});

module.exports=router;
