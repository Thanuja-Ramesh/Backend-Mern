import { useState } from "react"


const useCounter = (init) => {
    const [count,setCount]=useState(init)
    const increment =() =>{
        setCount((p)=> p + 1)
    }
    const decrement =() =>{
        setCount((p)=> p - 1)
    }
    const reset =() =>{
        setCount(0)
    }
    return{count,increment,decrement,reset}
  
}

export default useCounter
