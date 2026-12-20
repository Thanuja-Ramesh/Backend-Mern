import express from 'express'

const router=express.Router()

router.get("/students",(req,res)=>{
    console.log(req);
    res.send("All students")
    
})

export default router