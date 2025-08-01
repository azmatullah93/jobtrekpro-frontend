// src/lib/axios.ts
// import axios from "axios";

// const api = axios.create({
//   baseURL: "http://localhost:3002/register", // your backend base URL
//   withCredentials: true, // send cookies if your backend uses sessions
// });

// export default api;



// src/lib/axios.ts
import axios from "axios";

const api = axios.create({
  baseURL: "http://192.168.1.28:3000/profile",
  withCredentials: true, // send cookies if your backend uses sessions
});

export default api;
