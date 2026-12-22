import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username:{type:String,required:true,trim:true},
    usermobile:Number,
    userage:Number,
    status:Boolean,
    createdby:{type:String,default:"Admin"}
},{timestamps:true})

const userModels=mongoose.model("usersdata",userSchema)

export default userModels