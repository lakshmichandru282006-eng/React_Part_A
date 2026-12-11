const jwt=require("jsonwebtoken");
function authenticateToken(req,res,next){const h=req.headers.authorization||"";const token=h.startsWith("Bearer ")?h.slice(7):null;if(!token)return res.status(401).json({message:"Authentication required"});try{req.user=jwt.verify(token,process.env.JWT_SECRET);next()}catch{return res.status(401).json({message:"Invalid or expired token. Please log in again."})}}
function requireAdmin(req,res,next){if(req.user?.role!=="admin")return res.status(403).json({message:"Admin access only"});next()}
module.exports={authenticateToken,requireAdmin};
