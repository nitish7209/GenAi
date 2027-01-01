 import getLlmResponse from "./src/llm.js"
 

 let prompt = "What is reactJs?"
 
let res = await getLlmResponse(prompt)
console.log(res.content)