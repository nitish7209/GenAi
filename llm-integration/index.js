import dotenv from "dotenv"
dotenv.config()
import { ChatGroq } from "@langchain/groq"


const llm = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: process.env.GROQ_API_KEY
})


const aiMsg = await llm.invoke("Hey, How are you?")

console.log(aiMsg)

