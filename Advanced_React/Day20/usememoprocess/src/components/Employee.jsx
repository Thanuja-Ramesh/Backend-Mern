import { useState } from "react"


const Employee = () => {
    const [emp,setEmp]=useState("")
    const [search,setSearch]=useState("")

    const empName=[
        {id:"01", Name:"Thanuja", Department:"IT",Salary:90000},
        {id:"02", Name:"Rajitha", Department:"Pharmacy",Salary:80000},
        {id:"03", Name:"Renitha", Department:"Account",Salary:60000},
        {id:"04", Name:"Suva", Department:"Admin",Salary:70000},
        {id:"05", Name:"Moni", Department:"IT",Salary:60000},
        {id:"06", Name:"Rithi", Department:"HR",Salary:50000},
        {id:"07", Name:"Divya", Department:"IT",Salary:60000},
        {id:"08", Name:"Diya", Department:"IT",Salary:40000},
        {id:"09", Name:"Ram", Department:"HR",Salary:30000},
        {id:"10", Name:"Siva", Department:"IT",Salary:90000}
    ]
    const searchemp= empName.filter((e)=>
        e.Name.toLowerCase().includes(search.toLowerCase())
    )
  return (
   <>
   <div>
    <input type="text" placeholder="Search..." onChange={(e)=>setSearch(e.target.value)} />
   
   {
    searchemp .map((e)=>(
        <div key={e.id}>
            <h1>{e.Name}</h1>
            <h1>{e.Department}</h1>
            <h1>{e.Salary}</h1>
        </div>

    ))
   }
</div>
   </>
  )
}

export default Employee
