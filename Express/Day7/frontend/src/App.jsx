import { useState } from "react"
import axios from 'axios'


const App = () => {

  const [taskdatas,setTaskDatas] = useState({tasktitle:"",usertask:"",taskdate:"",status:"Pending"})

  const handleChange=(e)=>{

    const copy={...taskdatas,[e.target.name]:e.target.value}

    setTaskDatas(copy)

  }
  const handleClick=async(e)=>{
    try{
      e.preventDefault()
      const res=await axios.post("http://localhost:5000/api/crud/taskadd",taskdatas)
      
      alert(res.data.msg)

      setTaskDatas({tasktitle:"",usertask:"",taskdate:"",status:""})
    }catch{

      alert(error.response.data.msg)

    }

  }

  return (
   <>
   <form>
    <input type="text" name="tasktitle" onChange={handleChange} value={taskdatas.tasktitle} placeholder="Enter the Title" />
    <input type="text" name="usertask" onChange={handleChange} value={taskdatas.usertask} placeholder="Enter the Task" />
    <input type="date" name="taskdate" onChange={handleChange} value={taskdatas.taskdate} />
    
   
   <select name="status" defaultValue={"Pending"} onChange={handleChange} >
    <option value="" disabled>Select One...</option>
    <option value={"Pending"}>Pending</option>
    <option value="inprocess">In Process</option>
    <option value="completed">Completed</option>
  </select>

  <button onClick={handleClick}>Add the Task</button>
   
   
   
   </form>
   
   </>
  )
}

export default App
