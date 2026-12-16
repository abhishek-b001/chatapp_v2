import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_SERVER,
  withCredentials: true,
});

export default API;
