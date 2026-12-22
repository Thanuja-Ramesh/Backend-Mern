import mongoose from "mongoose";

const crudSchema=new mongoose.Schema({
    username:String,
    userage:Number,
    usermobile:Number,
    useremail:{type:String,unique:true}

},{timestamps:true})



const crudModel = mongoose.model("mycollectiondata",crudSchema)


export default crudModel