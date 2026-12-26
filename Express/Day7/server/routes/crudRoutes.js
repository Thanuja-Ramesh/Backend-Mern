import express from 'express'
import { taskAdd } from '../controllers/crudController.js'

//http://localhost:5000/api/crud/taskadd

const routes=express.Router()

routes.post("/taskadd",taskAdd)


export default routes