import { useEffect, useMemo, useState } from "react"


const User = () => {
    const [user,setUser]=useState([])
    const [search,setSearch]=useState("")
    const [cat,setCat]=useState("")
    const [male,setMale]=useState("")
    const [female,setFemale]=useState("")
    const getDatas=async()=>{
        try {
            const res=await fetch("https://dummyjson.com/users")
            const changeData=await res.json()
            const key=Object.keys(changeData).find((e)=>Array.isArray(changeData[e]))
            setUser(changeData[key])
        } catch (error) {
            console.log(error);
            
            
        }
    }
    useEffect(()=>{
        getDatas()

    },[])

    let copy=[...user]
    const gender=[...new Set(user.map((e)=>e.gender))]

    const userMemo = useMemo(()=>{
        copy=copy.filter((e)=>e.firstName.toLowerCase().includes(search.toLowerCase()))
        if(cat){
            copy=copy.filter((e)=>e.gender==cat)
        }
        return copy

    },[search,user,cat])

    const handleSort=()=>{
        let sort=copy.sort((a,b)=>a.age - b.age)
        setUser(sort)
    }
    
    
    const handleMale=()=>{
        let count=user.filter((e)=>e.gender==="male")
        setMale(count.length)

    }
    const handleFemale=()=>{
        let count=user.filter((e)=>e.gender==="female")
        setFemale(count.length)
    }


  return (
    <>
    <div>
        <input type="text" placeholder="Search the name..." onChange={(e)=>setSearch(e.target.value)} />
    </div>
    <select onChange={(e)=>setCat(e.target.value)}>
        <option value="">select gender</option>
        {
            gender.map((e,i)=>(
                <option value={e} key={i}>{e}</option>

            ))
        }

    </select>
    <button onClick={handleSort}>Sort</button>
    <button onClick={handleMale}>Male</button>
    <button onClick={handleFemale}>Female</button>
    <div>
        <h2>Male:{male}</h2>
        <h2>Female:{female}</h2>
    </div>

<div>
        {
            userMemo.map((e,i)=>(
                <div key={i}>
                    <h4>{e.firstName}</h4>
                    <p>{e.age}</p>
                    <p>{e.gender}</p>
                    
                </div>

            ))
        }
    </div>
    
    
    </>
  )
}

export default User
