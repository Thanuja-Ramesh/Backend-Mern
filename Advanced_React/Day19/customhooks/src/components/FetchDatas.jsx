
import useFetchDatas from "../hooks/useFetchDatas";

const FetchDatas = () => {

   

    const { saveData } = useFetchDatas("https://dummyjson.com/products")
    
   
    
    
    
 

  return (
    <>
          <div>
              {saveData.map((e) => (
                  <div key={e.id}>
                      <h2>{e.title}</h2>
                      <p>{ e.price}</p>
                  </div>
              ))}
      </div>
    </>
  );
};

export default FetchDatas;


