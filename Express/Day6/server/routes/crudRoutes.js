import express from 'express'
import { addingDatas ,gettingDatas,getByIdDatas} from '../controllers/crudControllers.js'

const routes=express.Router()

//http://localhost:5000/api/crud/register
//http://localhost:5000/api/crud/getdatas
//http://localhost:5000/api/crud/getdatasone

routes.post("/register",addingDatas)
routes.get("/getdatas",gettingDatas)
routes.get("/getdatasone/:userid",getByIdDatas)

export default routes