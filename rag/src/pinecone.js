import dotenv from 'dotenv';
dotenv.config();

import { Pinecone } from '@pinecone-database/pinecone';
import { PineconeEmbeddings, PineconeStore } from '@langchain/pinecone';

// 1024 Dimensions
export const embeddings = new PineconeEmbeddings({
  model: "multilingual-e5-large"
});

const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY
}); 

export const pineconeIndex = pc.index(process.env.PINECONE_INDEX);

export const namespace = "Tenex-policy"

export const getVectorStore = ()=>{
   return PineconeStore.fromExistingIndex(embeddings,{pineconeIndex, namespace})
}


