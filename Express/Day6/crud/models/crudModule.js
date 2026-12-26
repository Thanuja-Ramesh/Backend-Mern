import mongoose from "mongoose";

const crudSchema= new mongoose.Schema({
    username:String,
    userage:Number,
    useremail:String,
    usermobile:Number

},{timestamps:true})

const crudModel = mongoose.model("crudoperations",crudSchema)

export default crudModel