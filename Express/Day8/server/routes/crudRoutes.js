import express from 'express'
import { deletetask, gettask, taskAdd, updatetask } from '../controllers/crudController.js'

//http://localhost:5000/api/crud/taskadd
//http://localhost:5000/api/crud/gettask
//http://localhost:5000/api/crud/taskdel
//http://localhost:5000/api/crud/update

const routes=express.Router()

routes.post("/taskadd",taskAdd)
routes.get("/gettask",gettask)
routes.delete("/taskdel/:userid",deletetask)
routes.put("/update/:userid",updatetask)

export default routes