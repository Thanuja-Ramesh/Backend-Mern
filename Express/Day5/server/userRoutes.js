import express from 'express'
import { addDatas } from './controllers/userControllers.js'

//http://localhost:5000/api/users/register
const userRoutes = express.Router()

userRoutes.post("/register",addDatas)


export default userRoutes