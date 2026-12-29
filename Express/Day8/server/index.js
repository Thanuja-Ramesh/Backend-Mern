import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import authRoutes from './routes/authRoutes.js'
import ConnectDB from './config/db.js'

dotenv.config()

ConnectDB()

const app = express()

app.use(cors())
app.use(express.json())
app.use("/api/auth",authRoutes)


const PORT = process.env.PORT || 3000


app.listen(PORT,()=>{
    console.log(`Server Running on http://localhost:${PORT}`);
    
})


// http://localhost:5000/api/auth