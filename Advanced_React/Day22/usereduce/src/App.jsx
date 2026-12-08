// import { useCallback, useEffect, useMemo, useState } from "react"

import { useReducer } from "react";
// const App = () => {
//   const [showDatas, setShowDatas]=useState([])
//   const [search,setSearch]=useState("")
//   const [cart,setCart]=useState([])
//   const[total,setTotal]=useState("")

// const fetchData=async()=>{
//   try {
//     const res=await fetch("https://dummyjson.com/products")
//     const datas = await res.json()
//     const keys=Object.keys(datas).find((e)=>Array.isArray(datas[e]))
//     setShowDatas(datas[keys])

    
//   } catch (error) {
//     alert('Error',error)
    
//   }
// }
// useEffect(()=>{
// fetchData()
// },[])

// const handleChange=(e) =>{
//   setSearch(e.target.value)
// }


// const searchFilter=useMemo(()=>{
//   let copy=[...showDatas]
//   copy=copy.filter((e,i)=>e.title.toLowerCase().includes(search.toLowerCase()))
//   return copy

// },[showDatas,search])
// const addtocart =useCallback((datas)=>{
//   setCart((p)=>[...p,datas])

// },[cart])


// const buynow=useCallback((datas)=>{

//   let datasnew=[...datas]
//  datasnew= datasnew.reduce((a,e)=>a+e.price,0)
//   setTotal(datasnew)
//   setCart([])

// },[])


//   return (
//    <>
//    <h1>Show Products</h1>
//    Carts Count{cart.length}
   
//    <br />
//    <br />
//    <input type="text" placeholder="Search..." onChange={handleChange}/>
//    {
//     searchFilter.map((e,i)=>(
//       <div key={e.id}>
//         <h2>{e.title}</h2>
//         <h4>{e.price}</h4>
//         <button onClick={()=>addtocart(e)}>Add to cart</button>

//       </div>
      
//     ))
//    }
//   <hr />
//   <div>
//     Carts Datas
//   </div>
//   <div>
//     {cart.map((e,i)=>(
//       <div key={i}>
//         <h2>{e.title}</h2>
//         <h4>{e.price}</h4>
//       </div>
//     ))}

//     <div>
//       <button onClick={()=>buynow(cart)}>Buy Now</button>
//       <h1>{total}</h1>
//     </div>
//   </div>
   
   
//    </>
//   )
// }

// export default App




const App = () => {

  let init = 0

const reducer = (count, action) => {

  console.log('count',count);
  console.log('action',action);
  
  switch (action.type) {
    case "INC":
      return count + 1;
    
    case "DEC":
      return count - 1;
    
    case "RESET":
      return init
    
    default:
      return init
  }

  
};


  //  const [state,dispatch] = useReducer(reducer function,initvalue(state))
  
  const [count,dispatch] = useReducer(reducer,init)

   return (
    <>
       <h1>{count}</h1>

       <button onClick={()=>dispatch({type:"INC"})}>Increment</button>
       <button onClick={()=>dispatch({type:"DEC"})}>Decrement</button>
       <button onClick={()=>dispatch({type:"RESET"})}>Reset</button>
       
    </>
  );
};

export default App;

