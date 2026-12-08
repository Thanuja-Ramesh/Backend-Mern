import React, { useContext } from 'react'
import CounterContext from '../context/CounterContext'

const Cards = () => {

    const {count,handleClick}=useContext(CounterContext)
  return (
   <>
   <div>
    <div>
    <p>{count}</p>
   <p>Product Name</p>
   <h1>Product Price</h1>
   <button onClick={handleClick}>Add to Card</button>
   </div>
   </div>
   </>
  )
}

export default Cards
