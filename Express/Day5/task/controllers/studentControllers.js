import express from 'express'

const students=[{id:1, name:"Hima", course:"Mern"},
                {id:2, name:"Thara", course:"Java"},
                {id:3, name:"Shree", course:"React"}]
export const studentget=(req,res)=>{
    res.json(students)
}

export default students