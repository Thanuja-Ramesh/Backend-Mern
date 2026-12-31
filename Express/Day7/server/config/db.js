import mongoose from "mongoose";


const ConnectDB = async ()=>{

    try {
        const dbconn = await mongoose.connect(process.env.MONGO_URI)
        console.log(`DB Connected Successfully ${dbconn.connection.host}`);
        
    } catch (error) {

        console.log(error);
        process.exit(1)
        
        
    }

}


export default ConnectDB