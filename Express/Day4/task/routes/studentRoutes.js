import express from 'express'
import {add, get, getbyid} from '../controllers/studentController.js'

//http://localhost:5000/api/students/addingdata
//http://localhost:5000/api/students/gettingdata
//http://localhost:5000/api/students/getbyid

const routes=express.Router()

routes.post("/addingdata",add)
routes.get("/gettingdata",get)
routes.get("/getbyid/:userid",getbyid)


export default routes