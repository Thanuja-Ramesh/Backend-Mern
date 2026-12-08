import { useContext } from "react"
import { Link } from "react-router-dom"
import ThemeContext from "../context/ThemeContext"


const NavBar = () => {
  const {theme,handleClick,count}=useContext(ThemeContext)
  return (
   <>
   <div className={theme?"bg-black text-white flex justify-between items-center p-2 gap-20":"bg-purple-400 flex justify-between items-center p-2 gap-20"}>
    <div>Logo</div>
    <div className="gap-10 flex">
        <Link to={"/"}>Home</Link>
        <Link to={"/about"}>About</Link>
        <Link to={"/contact"}>Contact</Link>
        <button onClick={handleClick}>{theme?"Light":"Dark"}</button>
         <p>{count}</p>
    </div>
   </div>
   </>
  )
}

export default NavBar
