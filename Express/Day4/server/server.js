import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import sturoutes from './routes/studentsRoutes.js'

dotenv.config()

const server=express()

server.use(cors())

server.use(express.json())


server.use("/api/students",sturoutes)

const PORT = process.env.PORT || 3000

server.listen(PORT,()=>{
    console.log(`Server Running on http://localhost:${PORT}`);
    
})
 

//http://localhost:5000/api/students