import axios from "axios";

const API = axios.create({
  baseURL: "https://chatapp-v2-u6h4.onrender.com/api",
  withCredentials: true,
});

export default API;
