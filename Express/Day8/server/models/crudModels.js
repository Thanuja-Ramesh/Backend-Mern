import mongoose from "mongoose";

const crudSchema=new mongoose.Schema({
    tasktitle:String,
    usertask:String,
    taskdate:String,
    status:{type:String,default:"Pending"}


},{timestamps:true})

const crudModel = mongoose.model("crudopes",crudSchema)

export default crudModel