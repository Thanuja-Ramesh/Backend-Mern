import crudModel from "../models/crudModels.js"

export const addingDatas=async(req,res)=>{
    try{
       const{username,userage,usermobile,useremail}=req.body

        if(!username || !userage || !usermobile || !useremail){
            res.status(404).json({msg:"Data Needed"})
            return
        }

        const checkEmail = await crudModel.findOne({useremail})

    //  console.log(checkEmail);

    if(checkEmail){
        res.status(404).json({msg:"Already In Use"})
        return
    }
 const add=await crudModel.create({username,userage,usermobile,useremail})

        res.status(201).json({msg:"Successfully Created"})


    }catch(error){

        console.log('error',error);
        
        res.status(500).json({msg:error.message})
}

}

export const gettingDatas = async (req,res)=>{
 
      try {

        const getting = await crudModel.find()

        res.status(200).json({mydatas:getting})
        
      } catch (error) {

      console.log('error',error);

       res.status(500).json({msg:error.message})
        
      }


}

export const getByIdDatas=async(req,res)=>{

    try{

        const {userid} = req.params

        const getone = await crudModel.findById(userid)

        res.status(200).json({getone})



    }catch (error) {

      console.log('error',error);

       res.status(500).json({msg:error.message})
        
      }



}