const arr=[] 

const fallback=[
  { id: 1797776233188, name: 'React', mobile: 12345678 },
  { id: 1797776285727, name: 'Node', mobile: 9876544 },
  { id: 1797776298573, name: 'HTML', mobile: 9876544 }
]

export const addingStudentsData=(req,res)=>{

    console.log(req);
     const {name, mobile} = req.body
    
    if(!name || !mobile){
        res.status(404).json({msg:"Data is invalid"})
        return  
    }

    const obj={id:Date.now(),name,mobile}

    arr.push(obj)

    console.log(arr);

   

    res.status(201).json({msg:"Successfully Added into an Array"})
}

export const getStudentsData=(req,res)=>{

    if(arr.length==0){
        res.status(400).json({msg:"No Datas Found"})
        return
    }

    res.status(200).json({arr})
}

export const getById=(req,res)=>{
    // console.log(req);
    const {userid}=req.params
    // console.log(userid);

    const datasget = arr.length == 0 ?fallback.find((e)=>e.id==userid):arr.find((e)=>e.id==userid)
    console.log(datasget);
    
    if(!datasget){
        res.status(404).json({msg:"No Datas Found"})
        return
    }

    res.status(200).json({datasget})
    

}


export const getByQuery=(req,res)=>{

    console.log(req.query);
    

}