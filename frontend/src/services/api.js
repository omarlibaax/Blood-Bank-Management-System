import axios from "axios";


const api = axios.create({

baseURL:"http://localhost:8080/api",

headers:{
"Content-Type":"application/json"
}

});





api.interceptors.request.use(

(config)=>{


const user =
sessionStorage.getItem("user");



if(user){


const data =
JSON.parse(user);



if(data.token){


config.headers.Authorization =
`Bearer ${data.token}`;


}


}



console.log(
"REQUEST TOKEN:",
config.headers.Authorization
);



return config;


},


(error)=>{

return Promise.reject(error);

}

);



export default api;