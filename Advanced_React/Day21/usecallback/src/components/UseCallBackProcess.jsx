import { useCallback, useEffect, useMemo, useState } from "react";
import ButtonReturn from "./ButtonReturn";
const UseCallBackProcess = () => {
     // const timer = useCallback(() => {
          
      //   //  function logic
    
    // },[])
    
    
  const [count, setCount] = useState(0)
    
    const [theme, setTheme] = useState(false)

 
   
   const datas =  useCallback(() => {

        console.log('ruuning co recreated');
          setCount((p)=>p+1)
        

     
 
 },[])

  

    
    
console.log('componet rendering');

    

  return (
    <>
         
          <h1>{count}</h1>
          <div>
              {theme?"Dark":"Light"}
          </div>

          <ButtonReturn newdatas = {datas} />
          <button onClick={() => setTheme((p) => !p)}>{ theme?"Dark":"Light"}</button>
    </>
  );
};

export default UseCallBackProcess;