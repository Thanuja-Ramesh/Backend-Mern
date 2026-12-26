const arr=[]

export const add=(req,res)=>{
    console.log(req);

    const {name,age}=req.body

    const obj = {id:Date.now(),name,age}
    arr.push(obj)
    res.status(201).json({msg:"Success"})
    
}

export const get=(req,res)=>{
    res.status(200).json({arr})
}

export const getbyid=(req,res)=>{
    console.log(req);
    
}