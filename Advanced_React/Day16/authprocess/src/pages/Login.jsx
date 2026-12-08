import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"


const Login = () => {
  const navigate=useNavigate()

     const [savedata,setSaveData]=useState({useremail:"",userpassword:""})
   
   const handleChange=(e)=>{
      setSaveData((p)=>({...p,[e.target.name]:e.target.value}))
  
  
   }
   const handleSubmit=(e)=>{
      e.preventDefault()
      if(!savedata.useremail || !savedata.userpassword){
          alert("Fill the datas")
          return
          navigate("/dashboard")
      }
  
  
  
  let getDatas=JSON.parse(localStorage.getItem("authdatas")) || []
  
  const checkEmail=getDatas.find((e)=>e.useremail==savedata.useremail && e.userpassword==savedata.userpassword)
  if(!checkEmail){
  alert("Please enter the valid datas")
  return
  
  }
 
  localStorage.setItem("isActive",JSON.stringify(checkEmail))
  alert("Valid")
  setSaveData({useremail:"",userpassword:""})
}
  return (
    <>
    <form onSubmit={handleSubmit}>
        <input type="email" value={savedata.useremail} name="useremail" onChange={handleChange} placeholder="Enter the Email" />
        <input type="password" value={savedata.userpassword} name="userpassword" onChange={handleChange} placeholder="Enter the Password" />
        <input type="submit" value={"Login"} />
    
    </form>
    <p>If you are not registered <Link to="/register">Register</Link></p>
    </>
  )
}

export default Login
