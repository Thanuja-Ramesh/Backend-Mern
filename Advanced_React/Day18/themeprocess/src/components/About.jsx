import React, { useContext } from 'react'
import ThemeContext from '../context/ThemeContext'

const About = () => {
  const {theme}=useContext(ThemeContext)
  return (
    <>
      <div className={theme?"bg-black text-white h-100  flex justify-center items-center p-10":"bg-purple-400 flex justify-center h-100 items-center p-10 "}>
    <h1>About</h1>
   </div>
    
    </>
  )
}

export default About
