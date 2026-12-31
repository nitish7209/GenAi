import dotenv from "dotenv"
dotenv.config()
import { ChatGroq } from "@langchain/groq"
import rl from "readline/promises"

const readLine = rl.createInterface({
    input: process.stdin,
    output: process.stdout
})




const llm = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: process.env.GROQ_API_KEY
})


while (true) {
    let userInput = await readLine.question("Enter your message: ")
    
    const aiMsg = await llm.stream([
        {
            role: "user",
            content: userInput
        }
    ])
    for await (const chunk of aiMsg) {
        process.stdout.write(chunk.content)
    }
    console.log()
}


