const mongoose=require("mongoose");
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true},description:{type:String,required:true},price:{type:Number,required:true,min:0},category:{type:String,trim:true,default:""},imageUrl:{type:String,trim:true,default:""},createdBy:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true}},{timestamps:true});
module.exports=mongoose.model("Product",schema);
