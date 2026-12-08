import React, { useContext } from 'react'
import ThemeContext from '../context/ThemeContext'

const Contact = () => {
  const {theme,handleClick}=useContext(ThemeContext)
  return (
    <>
     <div className={theme?"bg-black text-white h-100  flex justify-center items-center p-10":"bg-purple-400 flex justify-center h-100 items-center p-10 "}>
    <h1>Contact</h1>
    <button onClick={handleClick}>{theme?"Light":"Dark"}</button>
   </div>
    </>
  )
}

export default Contact
