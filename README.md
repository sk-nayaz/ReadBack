# ReadBack

Teach an idea from your reading in Telugu, Hindi or English. ReadBack asks a follow-up based on your explanation, shows evidence from the text and lets you save one action for tomorrow. A three-question quiz is also available.

Solo project for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon) · December 25–30, 2026 · **Resolution 01 — Read More Books**.

ReadBack is for readers who read in English and find it easier to explain what they remember in Telugu or Hindi. Read a paragraph in one language, answer in another, and use the original sentence to see which detail you missed.

[Try ReadBack online](https://readback-ldlz.onrender.com). Choose తెలుగు · Telugu to hear a question, record or type an answer, and review the source line.

Practice supports ten Indian languages plus English. Use **Translate passage** (Mayura, up to 1,000 characters) or **Import book page** (Document AI, one PNG/JPEG page up to 3 MB). The original passage stays available for grounded questions.

## Run locally

Use Node.js 22.13 or newer. The app uses Node's built-in HTTP server and browser APIs. From the ReadBack directory, run `npm start` and open [ReadBack](http://127.0.0.1:3218/). Set `PORT` to use a different local port.

### Try the sample

Choose Hindi and start recall. Try answering the first question with “बारिश से बचाने के लिए।” Compare your answer with the sentence about frost. Select **Try again** and enter “पाले से बचाने के लिए।” Choose **Got it** or **Review later**. The sample uses three preset questions and self-assessment.

### Connect Sarvam

1. Open [API Keys in Indus](https://indus.sarvam.ai/key-management), choose your workspace and create a key named ReadBack. Copy the value immediately. Sarvam shows it only once.
2. If `.env` does not exist, copy `.env.example` to `.env`. Put the key after `SARVAM_API_KEY=` in `.env` and save. An environment variable of the same name takes precedence.
3. Refresh the page. Choose a language and select **Teach Me Back**. Try explaining how seeing a book on your pillow reminds you to read. Answer the follow-up, then save a concrete plan such as “After dinner I’ll put a book on my pillow.” Open **Review** tomorrow to mark it done. You can also paste your own notes, up to 4,000 characters.
4. Use **Listen** to hear the question. Type or record up to 25 seconds, edit the transcript, and choose **Share explanation**. Recording needs microphone permission. Typed answers work independently.
5. To practice without spending credits, choose **Practice with the offline sample**.

## How the checks work

- [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/chat-completions) generates questions and compares answers with the passage. The server rejects generated quotes that do not occur verbatim in the passage. A matching quote confirms the words are present. Readers can use it to double-check the model’s interpretation.
- [Saaras v4](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/overview) transcribes a short recording. [Bulbul v4 Flash](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/overview) reads questions and feedback.
- Live sessions send the supplied material and recordings to Sarvam. Use text and audio you have permission to share. The local server keeps the API key on the server and processes requests in memory.
- Review stores the question, source quote, language and next review time in this browser. Use **Review → Clear all** to remove them. A review session uses the saved excerpt for context.

## Placement reading practice

Choose DBMS, operating systems, networking, OOP or algorithms. Each stop pairs an original mini-reading with a suggested textbook topic. Choose My own reading to paste a section or import an image you can share.

Select an answer language and start a mock interview. Answer the English question by voice or text, compare your response with the quoted reading and listen to an English example. Retry from memory in English and answer a follow-up based on that retry. Feedback is based on text, including editable transcripts. It does not measure pronunciation or predict hiring outcomes.

Completing all three responses marks a built-in reading as practised in this browser, regardless of score. Custom readings do not count toward the five topics. The quiz and Teach Me Back remain available below the interview button.

## Close the Book

Pick a short reading or save a book title, page number and your own passage. A photo can supply the text. Close the book and explain it by voice or text. Feedback pairs a verified passage sentence with your exact words when the tutor detects a contradiction. Retry after reading the correction.

Your selected page, practised sections, corrections and recall dates stay in this browser. Return the next calendar day to answer a question before revealing the page. Successful delayed recalls return after 3, 7 and then 14 days. Placement interviews and the other practice modes are available separately.
