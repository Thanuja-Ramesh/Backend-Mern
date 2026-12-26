import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import studentRoutes from './routes/studentRoutes.js'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())
app.use("/api/students",studentRoutes)

const PORT=process.env.PORT||3000

app.get("/api/users",(req,res)=>{
    console.log(req);
    res.send("All Users")
    
})

app.listen(PORT,()=>{
    console.log(`Serve Running on http://localhost:${PORT}`);
    
})

//http://localhost:5000/api/users
//http://localhost:5000/api/students

