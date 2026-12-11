require("dotenv").config();
const express=require("express"), mongoose=require("mongoose"), cors=require("cors");
const auth=require("./routes/auth"), products=require("./routes/products"), cart=require("./routes/cart"), orders=require("./routes/orders");
const app=express(), PORT=process.env.PORT||5000;
app.use(cors({origin:process.env.CLIENT_URL||"http://localhost:5173"}));
app.use(express.json({limit:"2mb"}));
app.get("/api/health",(_req,res)=>res.json({message:"LUX SPACE API is running"}));
app.use("/api/auth",auth); app.use("/api/products",products); app.use("/api/cart",cart); app.use("/api/orders",orders);
app.use((err,req,res,next)=>{console.error("API error:",err.message);res.status(500).json({message:"Unexpected server error"});});
async function start(){
 if(!process.env.MONGO_URI||!process.env.JWT_SECRET){console.error("MONGO_URI and JWT_SECRET must be set in server/.env");process.exit(1);}
 try { await mongoose.connect(process.env.MONGO_URI); console.log("MongoDB connected successfully"); app.listen(PORT,()=>console.log(`LUX SPACE server running at http://localhost:${PORT}`)); }
 catch(e){console.error("MongoDB connection error:",e.message);process.exit(1);}
}
start();
