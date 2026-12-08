import { useCallback, useEffect, useMemo, useState } from "react"
import ProductListing from "./ProductListing"


const ProductProcess  = () => {
    const [products,setProducts]=useState([])
    const [cards,setCards]=useState([])
    const getdata=async()=>{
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
        getdata()
    },[])

    const addToCard=useCallback((datas)=>{

        setCards((p)=>[...p,datas])

    },[])

    const total= useMemo(()=>{
        let datas = cards.reduce((a,c)=>a+c.price,0)
        return Math.floor(datas)

    },[cards])
  return (

    <>
    <div>
        {
            cards.map((e,i)=>(
                <div key={i}>
                    <h2>{e.title}</h2>
                </div>
            ))
        }
    </div>
    
    
    
    
    <div>
        <h3>cards count {cards.length}</h3>
        <h4>total={total}</h4>


        {products.map((e)=>(
           <ProductListing key={e.id} datas={e} addtocard={addToCard}/>
        ))
            
        }
    </div>
    
    </>
  )
}

export default ProductProcess  

