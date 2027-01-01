// 1. Load pdf

import {PDFLoader} from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { PineconeStore } from "@langchain/pinecone"
import { embeddings, pineconeIndex, namespace } from "./pinecone.js";

const loader = new PDFLoader("data/tenex-leave-policy.pdf");

const docs = await loader.load()
console.log(docs)

// 2. Pdf chunks

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 100
})

const chunks = await splitter.splitDocuments(docs)
console.log("chunks");

console.log(chunks)


//  3. Embeddings & Vector Store

console.log("Ingesting chunks...");
await PineconeStore.fromDocuments(chunks, embeddings, {
    pineconeIndex,
    namespace
})

console.log("Ingestion complete");



