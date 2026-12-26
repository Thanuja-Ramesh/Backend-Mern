const arr = []

export const add = (req, res) => {

    console.log(req.body)

    const { name, age } = req.body
    const obj = {id:Date.now(), name, age }
    arr.push(obj)
    console.log(req)
    res.status(201).json({ msg: "successfull" })
}

export const getdata=(req,res)=>{
    console.log(req)
    res.status(201).json(arr)
}

export const getId=(req,res)=>{
    console.log(req)

}