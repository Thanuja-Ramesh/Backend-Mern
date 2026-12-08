import { Route, Routes } from "react-router-dom"
import Counter from '../components/Counter'
import Cards from "../components/Cards"
import NavBar from "../components/NavBar"


const AppRoutes = () => {

  return (
   <>
   <NavBar/>
   <Routes>
    <Route path="/" element={<Counter/>}/>
    <Route path="/cards" element={<Cards/>}/>

   </Routes>
   </>
  )
}

export default AppRoutes
