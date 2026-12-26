import crudModel from '../models/crudModels.js'

export const addingData=async(req,res)=>{
    try {
        const{username,userage,useremail,usermobile}=req.body
        const add=await crudModel.create({username,userage,useremail,usermobile})
        res.status(201).json({msg:"successfully created"})
        if(!username || !userage || !useremail || !usermobile){
            res.status(404).json({msg:"datas not found"})
            return
        }
        
    } catch (error) {
        console.log(error);
        
        
    }
}

export const dataread=async(req,res)=>{
    try{
        const getting=await crudModel.find()
        res.status(201).json({msg:"for seeing the data",getting})

    }catch{
        console.log(error)
    }

}

export const dataupdate=async(req,res)=>{
    try{
        const {userid}=req.params
        const{username,userage,useremail,usermobile}=req.body
        const updatedata=await crudModel.findByIdAndUpdate(userid,{username,userage,useremail,usermobile})
        res.status(200).json({msg:"Successfully Updated"})


    }catch{
        console.log(error);
        
    }
}

export const datadelete=async(req,res)=>{
    try {
        const {userid}=req.params
        const deletedata=await crudModel.findByIdAndDelete(userid)
        res.status(200).json({msg:"Successfully Deleted"})
        
        
    } catch (error) {
        console.log(error);
        
        
    }
}