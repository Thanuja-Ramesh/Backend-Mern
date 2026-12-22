import mongoose from "mongoose";

const ConnectDB=async (req,res)=>{
    try{
        const conn= await mongoose.connect(process.env.MONGO_URI)
        console.log(`DB Connected Successfully ${conn.connection.host}`);
        
   

    }catch(error){
        console.log(error);
        process.exit(1)
        

    }
}

export default ConnectDB