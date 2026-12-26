import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import productRoutes from './routes/productRoutes.js'

dotenv.config()

const app= express()

app.use(cors())
app.use(express.json())
app.use("/api/products",productRoutes)

const PORT = process.env.PORT || PORT

app.listen(PORT,()=>{
    console.log(`Server Running on http://localhost:${PORT}`);
    
})

//http://localhost:5000/api/products