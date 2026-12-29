import express from 'express'
import { gettask, taskAdd } from '../controllers/crudController.js'

//http://localhost:5000/api/crud/taskadd
//http://localhost:5000/api/crud/gettask

const routes=express.Router()

routes.post("/taskadd",taskAdd)
routes.get("/gettask",gettask)

export default routes