import axios from "axios";



export async function askQuestion(prompt: string) {
  const res = await axios.post(" http://localhost:4000/ask", { prompt });
  return res.data;
  
}
