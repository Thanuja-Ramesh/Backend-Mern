import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import studentRoutes from './routes/studentRoutes.js'

dotenv.config()

const app=express()

const PORT=process.env.PORT || 3000

app.use(cors())

app.use(express.json())

app.use('/api/student',studentRoutes)



app.listen(PORT,()=>{
    console.log(`Serve Running on http://localhost:${PORT}`);
    
})