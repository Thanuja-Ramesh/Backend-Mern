import { Route, Routes } from "react-router-dom"
import NavBar from "../components/NavBar"
import StudentDetails from "../pages/StudentDetails"


const AppRoutes = () => {
  return (
   <>
   <NavBar/>
   <Routes>
    <Route path="/" element={<StudentDetails/>} />



   </Routes>
   
   
   </>
  )
}

export default AppRoutes
