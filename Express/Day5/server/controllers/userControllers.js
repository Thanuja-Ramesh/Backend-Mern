import userModels from "../models/userModels.js"

export const addDatas = async (req,res)=>{
     
    const status = true

    try {

        const {username,usermobile,userage,status} = req.body

        if(!username || !usermobile || !userage){
            res.status(404).json({msg:"Please Fill the Form"})
            return
        }

        const adding = await userModels.create({username,usermobile,userage,status})

        res.status(201).json({msg:"Successfully Done"})
        
    } catch (error) {

        console.log('error',error);

        res.status(500).json({msg:"Internal Error"})
        
        
    }
}