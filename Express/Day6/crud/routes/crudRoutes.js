import express from 'express'
import { addingData, dataread, dataupdate,datadelete } from '../controllers/crudController.js'

const routes=express.Router()

routes.post("/create",addingData)
routes.get("/read",dataread)
routes.put("/update/:userid",dataupdate)
routes.delete("/delete/:userid",datadelete)
export default routes


//http://localhost:5000/api/crud/create
//http://localhost:5000/api/crud/read
//http://localhost:5000/api/crud/update 
//http://localhost:5000/api/crud/delete 