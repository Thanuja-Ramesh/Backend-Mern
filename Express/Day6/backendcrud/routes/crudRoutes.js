import express from 'express'
import { addingdata, deletedata, getdata, updatedata } from '../controllers/crudControllers.js'

//http://localhost:5000/api/crud/create
//http://localhost:5000/api/crud/read
//http://localhost:5000/api/crud/update
//http://localhost:5000/api/crud/delete

const routes=express.Router()

routes.post("/create",addingdata)
routes.get("/read",getdata)
routes.put("/update/:userid",updatedata)
routes.delete("/delete/:userid",deletedata)

export default routes