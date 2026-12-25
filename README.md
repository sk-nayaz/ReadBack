# ReadBack

Read a short passage, hide it, and explain what you remember in Hindi or English. ReadBack asks three questions, one at a time. Each answer comes back with a line from the original passage. You can retry immediately or save the question for tomorrow.

Solo project for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon) · December 25–30, 2026 · **Resolution 01 — Read More Books**.

ReadBack is for readers who read in English and find it easier to explain what they remember in Hindi. Read a paragraph in one language, answer in another, and use the original sentence to see which detail you missed.

## Run locally

Use Node.js 22.13 or newer. The app uses Node's built-in HTTP server and browser APIs. From the ReadBack directory, run `npm start` and open [ReadBack](http://127.0.0.1:3218/). Set `PORT` to use a different local port.

### Try the sample

Choose Hindi and start recall. Try answering the first question with “बारिश से बचाने के लिए।” Compare your answer with the sentence about frost. Select **Try again** and enter “पाले से बचाने के लिए।” Choose **Got it** or **Review later**. The sample uses three preset questions and self-assessment.

### Connect Sarvam

1. Open [API Keys in Indus](https://indus.sarvam.ai/key-management), choose your workspace and create a key named ReadBack. Copy the value immediately. Sarvam shows it only once.
2. If `.env` does not exist, copy `.env.example` to `.env`. Put the key after `SARVAM_API_KEY=` in `.env` and save. An environment variable of the same name takes precedence.
3. Refresh the page. Paste up to 4,000 characters containing three distinct details. Choose a language and start.
4. Use **Listen** to hear the question. Type or record up to 25 seconds, edit the transcript, and choose **Check answer**. Recording needs microphone permission. Typed answers work independently.
5. To practice without spending credits, choose **Practice with the offline sample**.

## How the checks work

- [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/chat-completions) generates questions and compares answers with the passage. The server rejects generated quotes that do not occur verbatim in the passage. A matching quote confirms the words are present. Readers can use it to double-check the model’s interpretation.
- [Saaras v4](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/overview) transcribes a short recording. [Bulbul v4 Flash](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/overview) reads questions and feedback.
- Live sessions send the supplied material and recordings to Sarvam. Use text and audio you have permission to share. The local server keeps the API key on the server and processes requests in memory.
- Review stores the question, source quote, language and next review time in this browser. Use **Review → Clear all** to remove them. A review session uses the saved excerpt for context.
