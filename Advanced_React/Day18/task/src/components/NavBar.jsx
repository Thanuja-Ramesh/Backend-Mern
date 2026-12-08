import { Link } from "react-router-dom"



const NavBar = () => {
  return (
    <>
    <div className="bg-black flex text-white p-2 justify-between items-center">
        <div className="gap-5 flex" >useState,useEffect and useRef</div>
        <div>
            <Link to ="/">Student Management System</Link>
        </div>
    </div>
    
    

    
    </>
  )
}

export default NavBar
