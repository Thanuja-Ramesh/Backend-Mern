import crudModel from "../models/crudModels.js"

export const taskAdd = async (req,res) => {


    // console.log(req.body.status);
    

    try { 
        const {tasktitle,usertask,taskdate,status} = req.body

        if(!tasktitle || !usertask || !taskdate || !status){
            res.status(404).json({msg:"Data Not Filled"})
            return
        }
        
        const checkTitle = await crudModel.findOne({tasktitle})

        if(checkTitle){
            res.status(404).json({msg:"Already this title is Used"})
            return
        }

        const add = await crudModel.create({tasktitle,usertask,taskdate,status})

        res.status(201).json({msg:"Successfully Task Added"})


    } catch (error) {


        console.log('Error',error);

        res.status(500).json({msg:error.message})
        
        
    }

}

export const gettask=async(req,res)=>{

    try {
        const getdata=await crudModel.find()
        res.status(200).json({msg:"Success",getdata})
        
    } catch (error) {
            console.log('Error',error);

        res.status(500).json({msg:error.message})
        
  
        
    }
}
export const deletetask=async(req,res)=>{
    try {
        const {userid} = req.params
        const deletes=await crudModel.findByIdAndDelete(userid)
        res.status(200).json({msg:"deleted"})


        
    } catch (error) {
         console.log('Error',error);
         res.status(500).json({msg:"Internal Error"})
        
    }
}

export const updatetask=async(req,res)=>{
    try {
        const {userid} = req.params
       const {tasktitle,usertask,taskdate,status} = req.body

        if(!tasktitle || !usertask || !taskdate || !status){
          return res.status(404).json({msg:"Fill the Form"})
           
        }

        const updates=await crudModel.findByIdAndUpdate(userid,{tasktitle,usertask,taskdate,status},{returnDocument:"after",runValidators:true})
        res.status(200).json({msg:"Updated Successfully",updates})        
    } catch (error) {
         console.log('Error',error);
         res.status(500).json({msg:"Internal Error"})
        
    }
}
