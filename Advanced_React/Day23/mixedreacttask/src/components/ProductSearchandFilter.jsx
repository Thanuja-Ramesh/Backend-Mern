import { useEffect, useMemo, useState } from "react"


const ProductSearchandFilter = () => {
    const [saveData,setSaveData]=useState([])
    const [search,setSearch]=useState("")
    const [cat,setCat]=useState("")
    const [loading,setLoading]=useState(true)
const fetchData=async()=>{
    try {
const res=await fetch("https://dummyjson.com/products")
const parseData=await res.json()
const key=Object.keys(parseData).find((e)=>Array.isArray(parseData[e]))
setSaveData(parseData[key])


        
    } catch (error) {
        console.log(error);
        
        
    }
    finally{
        setLoading(false)
    }
}

useEffect(()=>{
    fetchData()

},[])

let copy=[...saveData]

    const duplicateRemove =[...new Set(copy.map((e)=>e.category))]


const computedValue=useMemo(()=>{

    
    copy=copy.filter((e,i)=>e.title.toLowerCase().includes(search.toLowerCase()))
    if(cat){
        copy=copy.filter((e)=>e.category == cat)
    }
    
    
    return copy
},[saveData,search,cat])

  return (
   <>
   
   <div>
    <input type="text" placeholder="Search..." onChange={(e)=>setSearch(e.target.value)} />
   </div>
   <select onChange={(e)=>setCat(e.target.value)}>
    <option value="">Select One...</option>
    {
     duplicateRemove.map((e,i)=>(
        <option value={e} key={i}>{e}</option>
     ))
    }

   </select>

   {loading?(<p>Loading products...</p>):computedValue.length===0?(<p>No Products Found</p>):
   <div>
    
    {computedValue.map((e,i)=>(
        <div key={i}>
            <h2>{e.title}</h2>
            <p>{e.category}</p>

        </div>
    ))

    }

   </div>
   
   
   }
   </>
  )
}

export default ProductSearchandFilter

