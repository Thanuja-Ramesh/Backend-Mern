import express from 'express'
import { add , getdata, getId} from '../controller/productController.js'


//http://localhost:5000/api/products/adddata
//http://localhost:5000/api/products/getdata
//http://localhost:5000/api/products/getid


const routes=express.Router()

routes.post("/adddata", add)
routes.get("/getdata",getdata)
routes.get("/getid/:userid",getId);


export default routes