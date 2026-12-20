import express from 'express'
import dotenv  from 'dotenv'
import cors from 'cors'
import studentRoute from "./routes/studentRoute.js"




dotenv.config()

const app=express()

const PORT=process.env.PORT || 3000

app.use(cors())

app.use(express.json())

app.use("/api", studentRoute)

app.get("/api/user",(req,res)=>{
    console.log(req)

    res.send("API working")
})

app.listen(PORT,()=>{
    console.log(`Serve Running on http://localhost:${PORT}`);
    
})
