import { Route, Routes } from "react-router-dom"
import NavBar from "../components/NavBar"

import Home from "../components/Home"
import Profile from "../components/Profile"


const AppRoutes = () => {
  return (
    <>
    <NavBar/>
    <Routes>
        <Route path="/" element={<Home/>}/>
        
        <Route path="/profile" element={<Profile/>}/>
    </Routes>
    </>
  )
}

export default AppRoutes
