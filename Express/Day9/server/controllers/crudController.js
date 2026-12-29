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
        
    } catch (error) {
            console.log('Error',error);

        res.status(500).json({msg:error.message})
        
  
        
    }
}