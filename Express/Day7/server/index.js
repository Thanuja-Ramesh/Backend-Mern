import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import crudRoutes from './routes/crudRoutes.js'
import connectDB from './config/db.js'


dotenv.config()
connectDB()


const app=express()
app.use(cors())
app.use(express.json())
app.use("/api/crud",crudRoutes)


const PORT=process.env.PORT || 3000

app.listen(PORT,()=>{
    console.log(`Serve Running on http://localhost:${PORT}`);
    
})

//http://localhost:5000/api/crud
