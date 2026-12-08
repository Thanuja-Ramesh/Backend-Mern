import { Route, Routes } from "react-router-dom"
import NavBar from "../components/NavBar"
import About from "../components/About"
import Contact from "../components/Contact"
import Home from "../components/Home"


const AppRoutes = () => {
  return (
    <>
    <NavBar/>
    <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/about" element={<About/>}/>
        <Route path="/contact" element={<Contact/>}/>
    </Routes>
    </>
  )
}

export default AppRoutes
