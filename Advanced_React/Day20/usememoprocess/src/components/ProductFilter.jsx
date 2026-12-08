
import { useEffect, useMemo, useState } from "react";

const ProductFilters = () => {


    const [products, setProducts] = useState([])
    const [theme, setTheme] = useState(false)
    const [search, setSearch] = useState("")
    const [cat,setCat] = useState("")
    const [sort,setSort]=useState("")

     const getDatas = async () => {
          try {
              const res = await fetch("https://dummyjson.com/products")
              const change = await res.json()
              const key = Object.keys(change).find((e) => Array.isArray(change[e]))
              
              //console.log(change[key]);
    
              setProducts(change[key])
    
              
          } catch (error) {
              
              console.log(error);
              
            
          }
      }  
    
        useEffect(() => {
         getDatas()
        }, [])
    
    
    const uniqueCat = useMemo(() => {
        
        const duplicateRemove = [... new Set(products.map((e) => e.category))]
        
        return duplicateRemove


    },[products])

    
     const computedData = useMemo(() => {
    
          let copy = [...products]   
           
            
           copy = copy.filter((e, i) => e.title.toLowerCase().includes(search.toLocaleLowerCase()))
           
         if (cat) {
               copy = copy.filter((e)=>e.category == cat)
           }
            if (sort === "low") {
        copy.sort((a, b) => a.price - b.price)
        }

         if (sort === "high") {
        copy.sort((a, b) => b.price - a.price)
        }
         
         return  copy  
            
        },[products,search,cat,sort])





  return (
    <>
      <div>
              {theme?"Dark":"Light"}
          </div>
          
          <button onClick={()=>setTheme((p)=>!p)}>Theme Change</button>
          <div>
              
              <input type="text" placeholder="Search" onChange={(e) => setSearch(e.target.value)} />
              <select onChange={(e)=>setCat(e.target.value)}>
                  <option value="">Select One</option>
                  {uniqueCat.map((e, i) => (
                      <option value={e} key={i}>{ e } </option>
                  ))}
              </select>
             
              <select onChange={(e) => setSort(e.target.value)}>
              <option value="">Sort By Price</option>
              <option value="low">Low to High</option>
              <option value="high">High to Low</option>
             
              </select>
              <p>Total Products: {products.length}</p>

              <p>Filtered Products: {computedData.length}</p>
              {computedData.map((e) => (
                  <div key={e.id}>
                      <h3>{e.title}</h3>
                      <p>{e.price}</p>
                      <p>{e.category }</p>
                  </div>
              ))}
          </div>
    </>
  );
};

export default ProductFilters;
