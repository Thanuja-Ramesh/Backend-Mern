import { useEffect, useMemo, useState } from "react"


const Product = () => {
    console.log('running');
    
    const [products,setProducts]=useState([])
    const [theme,setTheme]=useState(false)
    // const [cat,setCat]=useState("")
    const [search,setSearch]=useState("")
   
   
    const getDatas=async()=>{
        try {
            const res=await fetch("https://dummyjson.com/products")
            const change=await res.json()
            const key=Object.keys(change).find((e)=>Array.isArray(change[e]))
            setProducts(change[key])
            
        } catch (error) {
            console.log(error);
            
            
        }
    }
    useEffect(()=>{
        getDatas()

    },[])

    

   const computedData=useMemo(()=>{
     let copy=[...products]
    // console.log('Copy');
    copy=copy.filter((e,i)=>e.title.toLowerCase().includes(search.toLowerCase()))
 
   
    return copy


   },[products,search])
   
  
 
  
  
    return (
    <>
    <div>
        {theme?"Dark":"Light"}
    </div>
    <button onClick={()=>setTheme((p)=>!p)}>Theme Change</button>
    <div>
        <input type="text" placeholder="Search..." onChange={(e)=>setSearch(e.target.value)} />
    {
        computedData.map((e)=>(
            <div key={e.id}>
                <h1>{e.title}</h1>
                <p>{e.price}</p>
            </div>
            
        ))
    }
    </div>
    
    </>
  )
}

export default Product
