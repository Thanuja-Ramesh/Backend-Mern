

import { useContext } from "react"
import ThemeContext from "../context/ThemeContext"


const Home = () => {
  const {theme,count}=useContext(ThemeContext)
  return (
   <>
   <div className={theme?"bg-black text-white h-100  flex justify-center items-center p-10":"bg-purple-400 flex justify-center h-100 items-center p-10 "}>
    <h1>Home</h1>
   <p>{count}</p>
   </div>
   </>
  )
}

export default Home
