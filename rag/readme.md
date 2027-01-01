# RAG Pipeline

Ask questions about a PDF and get answers based on its text.

The sample PDF is a leave policy for a company called Tenex Technologies. It is example data, not a real policy.

## What is RAG?

RAG means **Retrieval Augmented Generation**. The app first finds the relevant text in your documents, then gives that text to an LLM to write the answer.

Why: an LLM has not seen your private documents. Without RAG, it can only guess.

## How it works

**Ingest** (run once per PDF):

```
PDF -> chunks -> embeddings -> Pinecone
```

**Ask** (run for every question):

```
question -> search Pinecone -> top 3 chunks + question -> LLM -> answer
```

| Word | Meaning |
|---|---|
| Chunk | A small piece of the PDF text (up to 500 characters here) |
| Embedding | Text turned into numbers, so similar meanings can be found |
| Vector database | Stores the embeddings and searches them (Pinecone here) |
| LLM | The AI model that writes the answer |

## Tools

| Job | Tool |
|---|---|
| Read the PDF | LangChain `PDFLoader` with `pdf-parse` |
| Split the text | `RecursiveCharacterTextSplitter` |
| Embeddings | Pinecone, `multilingual-e5-large` (1024 dimensions) |
| Vector database | Pinecone |
| LLM | Groq, `openai/gpt-oss-120b` |

## Setup

You need Node.js, a [Groq](https://console.groq.com/keys) API key and a [Pinecone](https://app.pinecone.io) API key.

Run all commands from inside the `rag` folder.

**1. Install the packages**

```bash
npm install --legacy-peer-deps
```

The flag is needed because an optional LangChain package wants an older `dotenv`. This project does not use that package.

**2. Add your keys**

```bash
cp .env.example .env
```

Open `.env` and fill in your values.

**3. Create the Pinecone index** (only once)

```bash
node src/createIndex.js
```

**4. Store the PDF in Pinecone** (only once per PDF)

```bash
node src/ingest.js
```

Running it again stores the same chunks twice.

## Ask a question

Change the `question` line in `src/ask.js`:

```js
let question = "How many days of casual leave do I get?"
```

Then run:

```bash
node src/ask.js
```

Example answer:

```
You get 12 days of casual leave per year.
```

If the answer is not in the chunks it found, the LLM is told to say "I don't know".

## What each file does

You run three of these files yourself, in this order: `createIndex.js`, `ingest.js`, `ask.js`. The first two are needed only once.

### Files you run

**`src/createIndex.js`**: creates the Pinecone index

- Takes the index name from `PINECONE_INDEX` in `.env`.
- Uses 1024 dimensions, because the embedding model makes 1024 numbers for each chunk. The two must match.

**`src/ingest.js`**: puts the PDF into Pinecone

1. Loads `data/tenex-leave-policy.pdf`.
2. Splits the text into chunks of up to 500 characters. Neighbouring chunks can share up to 100 characters, so an idea is less likely to be cut in half.
3. Turns each chunk into an embedding and saves it in Pinecone.

**`src/ask.js`**: answers your question

1. Searches Pinecone for the 3 chunks closest to your question.
2. Puts those chunks and your question into a prompt.
3. Sends the prompt to the LLM and prints the answer.

**`server.js`**: a small test that sends one question to the LLM without using the PDF. Use it to check that your Groq key works.

### Helper files (used by the files above)

**`src/pinecone.js`**: connects to Pinecone. It holds the embedding model, the index and the namespace (a section inside the index that keeps one set of documents separate).

**`src/llm.js`**: connects to Groq. Its `getLlmResponse(prompt)` function sends a prompt and returns the answer as text. `temperature: 0` keeps the answers steady and less random.

### Other files

| File | What it is |
|---|---|
| `data/tenex-leave-policy.pdf` | The sample PDF |
| `.env.example` | Template for your `.env` file |
| `.env` | Your real keys. Git ignores it, so it is never pushed |
| `package.json` | List of packages the project needs |
| `package-lock.json` | Exact version of every package |

## Questions you can ask

Ask one question at a time. The wording of the answers can change a little.

**Simple facts**

| Question | Expected answer |
|---|---|
| How many paid leave days do I get per year? | 40 |
| How many sick leave days do I get? | 10 |
| When does the leave year start and end? | 1 January to 31 December |
| How early should I request earned leave? | At least 7 days in advance |
| Can I carry forward sick leave? | No |

**Real situations**

| Question | Expected answer |
|---|---|
| I have a fever today, what should I do? | Tell your manager the same day |
| Do I need a medical certificate for 3 sick days in a row? | Yes |
| What happens if I take more leave than I have? | The extra days are unpaid |
| I have 15 unused earned leave days. How many will I lose on 31 December? | 5 |
| I carried forward 10 days and used 4 by 30 June. What happens to the rest? | The other 6 expire |

**Not in the PDF** (the answer should be "I don't know")

- How many days of maternity leave do I get?
- Can I work from home?
- What is the notice period for resigning?

These check that the LLM does not make up answers.

## Use your own PDF

1. Put the PDF in `data/`.
2. Change the file path in `src/ingest.js`.
3. Change `namespace` in `src/pinecone.js`, so the new PDF is not mixed with the old one.
4. Run `node src/ingest.js`.

## Common problems

| Problem | Fix |
|---|---|
| `npm install` fails with `ERESOLVE` | Add `--legacy-peer-deps` |
| `This index has a document schema` | The index is the wrong type. Create a new one with `src/createIndex.js` |
| `src/ingest.js` seems stuck | LangChain may be retrying a failed request. Wait a few minutes to see the error |
| "I don't know", but the answer is in the PDF | Ask one question at a time, or change `3` to a higher number in `similaritySearch(question, 3)` in `src/ask.js` |
| `429 Rate limit reached` | You sent too many questions to Groq in one minute. Wait a minute and try again |
