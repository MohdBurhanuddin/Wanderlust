import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const fastApiClient = axios.create({
  baseURL: process.env.FASTAPI_URL,
  timeout: 5000,
});

export default fastApiClient;
