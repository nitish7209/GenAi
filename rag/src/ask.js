import { getLlmResponse } from './llm.js'
import { getVectorStore } from './pinecone.js'

let question = " How many paid leave days do I get per year and  How many sick leave days do I get and also tell me When does the leave year start and end and  How early should I request earned leave?"

let vectoreStore = await getVectorStore();

const result = await vectoreStore.similaritySearch(question, 3)

const context = result.map((doc) => doc.pageContent)

const prompt = `Answer the question from only this context if the answer is not in the context then say "I don't know". Context: ${context.join("\n")}

Question: ${question}

Reply in plain text only. Do not use Markdown, such as ** or #.
`

const res = await getLlmResponse(prompt)

console.log(res)