import { useEffect, useState } from "react"
import axios from 'axios'


const App = () => {

  const [taskdatas,setTaskDatas] = useState({tasktitle:"",usertask:"",taskdate:"",status:""})
  const [showdatas,setShowDatas] = useState([])
  const [editId,setEditID] = useState(null)
  
  const fetchDatas = async ()=>{
    try {
   

      const resDatas = await axios.get("http://localhost:5000/api/crud/gettask")

      //console.log(resDatas.data);

    const key = Object.keys(resDatas.data).find((e) => Array.isArray(resDatas.data[e]));

      //console.log(resDatas.data[key]);
      

      setShowDatas(resDatas.data[key] || []) 
      
      
    } catch (error) {

      alert(error.response.data.msg)
      
    }
  }


  useEffect(()=>{
    fetchDatas()
  },[])
 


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

      fetchDatas()
    }catch(error){

      alert(error.response.data.msg)

    }

  }
   const handleEdit=(user)=>{
    setTaskDatas(
  {    tasktitle:user.tasktitle,
       usertask:user.usertask,
       taskdate:user.taskdate,
       status:user.status,
       
  }
    )
    setEditID(user._id)
    
  }
  const handleUpdate=async(e)=>{
  try{
    e.preventDefault()
    const updatedata= await axios.put(`http://localhost:5000/api/crud/update/${editId}`,taskdatas)
     alert("Sucessfully Data Updated")
      setTaskDatas({ tasktitle: "", usertask: "", taskdate: "", status: ""})
      fetchDatas()
     setEditID(null)

  } catch (error) {

      console.log('error', error.response.data.msg)
}
}

  const handleDelete = async (userid) => {
    try {
      const del = await axios.delete(`http://localhost:5000/api/crud/taskdel/${userid}`)
      alert("Successfully Data Deleted")
      fetchDatas()

    } catch (error) {
      console.log('error', error.response.data.msg)
    }

  }

 

  return (
   <>
   <form>
    <input type="text" name="tasktitle" onChange={handleChange} value={taskdatas.tasktitle} placeholder="Enter the Title" />
    <input type="text" name="usertask" onChange={handleChange} value={taskdatas.usertask} placeholder="Enter the Task" />
    <input type="date" name="taskdate" onChange={handleChange} value={taskdatas.taskdate} />
    
   <select name="status" onChange={handleChange} value={taskdatas.status}>
    <option value="" >Select One...</option>
    <option value={"Pending"}>Pending</option>
    <option value="inprocess">In Process</option>
    <option value="completed">Completed</option>
  </select>

  {editId==null?<button onClick={handleClick}> add to data</button>:<button onClick={handleUpdate}> update to data</button>}
   
   
   
   </form>
   
   <div>
  <table border={2} cellPadding={5} cellSpacing={5} width={1000}>
    <thead>
      <tr>
        <th>S.No</th>
        <th>Task Title</th>
        <th>Task</th>
        <th>Task Date</th>
        <th>Status</th>
        <th>Action</th>
      </tr>
    </thead>

    <tbody>
      {showdatas.length == 0 ? 
        <tr>
          <td colSpan={6}>No Datas Found</td>
        </tr> :showdatas.map((e, i) => (
          <tr key={i}>
            <td>{i + 1}</td>
            <td>{e.tasktitle}</td>
            <td>{e.usertask}</td>
            <td>{e.taskdate}</td>
            <td>{e.status}</td>
            <td>
              <button onClick={()=>handleEdit(e)}>Edit</button> ||
              <button onClick={()=>handleDelete(e._id)}>Delete</button>
            </td>
          </tr>
        ))
      }
    </tbody>
  </table>
</div>
      
    </>
  );
};

export default App
