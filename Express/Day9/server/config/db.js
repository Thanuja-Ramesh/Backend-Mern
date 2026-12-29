import mongoose from "mongoose";

const connectDB=async()=>{
    try {

        const dbconn=await mongoose.connect(process.env.MONGO_URL)
        console.log(`DB Connected Successfully ${dbconn.connection.host}`);
        
        
    } catch (error) {
        console.log(error);
        process.exit(1)
        
        
    }
}
export default connectDB