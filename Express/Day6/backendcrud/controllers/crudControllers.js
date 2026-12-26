import crudModel from "../models/crudModels.js"

export const addingdata=async(req,res)=>{
    try {

   const {username,userage,useremail,usermobile}=req.body
    const add=await crudModel.create({username,userage,useremail,usermobile})
    res.status(201).json({msg:"Created"})

    if(!username || !userage || !useremail || !usermobile){
    res.status(404).json({msg:"data not found"})
    return

    }
        
    } catch (error) {
        console.log(error);
        
        
    }
}

export const getdata=async(req,res)=>{

    try {
    const get=await crudModel.find()
    res.status(200).json({msg:"To read the data",get})
        
    } catch (error) {
      console.log('error',error);
      res.status(500).json({msg:error.message})
      
        
    }
}

export const updatedata=async(req,res)=>{
    try {
        const {userid}=req.params
       const {username,userage,useremail,usermobile}=req.body
       const dataupdate=await crudModel.findByIdAndUpdate(userid,{username,userage,useremail,usermobile})
       res.status(200).json({msg:"updated"})
        
    } catch (error) {
        
    console.log(error);
    
    }
}

export const deletedata=async(req,res)=>{
    try {
        const {userid}=req.params
        const datadelete=await crudModel.findByIdAndDelete(userid)
        res.status(200).json({msg:"deleted"})
        
    } catch (error) {
        console.log(error);
        
        
    }
}
