import express from 'express'
import {studentget} from '../controllers/studentControllers.js'

//http://localhost:5000/api/student/register

const routes=express.Router()

routes.get('/register',studentget)


export default routes
