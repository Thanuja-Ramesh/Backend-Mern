import express from 'express'
import { Adding, login } from '../controllers/authController.js'

// http://localhost:5000/api/auth/register
// http://localhost:5000/api/auth/login

const routes=express.Router()


routes.post("/register",Adding)
routes.post("/login",login)


export default routes