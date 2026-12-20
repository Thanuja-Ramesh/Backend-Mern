import http from "http"
import dotenv from "dotenv"


dotenv.config()

const app=http.createServer()

const port=process.env.PORT || 4000

app.listen(port,()=>{
    console.log(`Server Running on http://localhost:${port}`);
    

})