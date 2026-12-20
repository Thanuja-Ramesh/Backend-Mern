import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'


dotenv.config()


const app=express()

const PORT = process.env.PORT || 3000

app.use(cors())

app.get("/api/products",(req,res)=>{
    console.log(req);
    res.send("Api is working")
    
})

app.listen(PORT,()=>{
    console.log(`Server Running on http://localhost:${PORT}`);
    
})
// http://localhost:5000/api/users