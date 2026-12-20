import express from 'express'
import { addingStudentsData, getById, getStudentsData,getByQuery } from '../controllers/studentsControllers.js'

//http://localhost:5000/api/students/add
//http://localhost:5000/api/students/getdata
//http://localhost:5000/api/students/getbyid/1797776233188
//http://localhost:5000/api/students/getbyQuery

const sturoutes=express.Router()


sturoutes.post("/add",addingStudentsData)
sturoutes.get("/getdata",getStudentsData)
sturoutes.get("/getbyid/:userid",getById)
sturoutes.get("/getbyQuery",getByQuery)

export default sturoutes
