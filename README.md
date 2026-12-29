# ReadBack

[Watch the 40-second ReadBack demo](https://youtu.be/gv58XNz8kro) - Close the Book, correct a mistake, and try a simulated next-day recall.

It is easy to finish a chapter and struggle to explain it the next day. ReadBack lets you close the book, explain an idea in a familiar language, check it against the page and revisit it tomorrow.

Built solo by Sk Nayaz Ahmed for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon) · **Read More Books**.

## Try it in one minute

1. [Open ReadBack](https://readback-ldlz.onrender.com/) without an account. Read the Democracy sample and select **Close the book**.
2. Explain the idea and one example in your own words. Try “People elect representatives and can question their decisions.” Choose **Check my understanding** and compare the feedback with the quoted sentence.
3. Open **My mistakes and recall history** on the reading desk. Return tomorrow in the same browser to recall the idea before seeing the page.
4. For your own book, choose **Add a page**. Paste text, scan a page with Document AI, or dictate a note. Edit the text and choose **Save for tomorrow’s recall**.

Practice supports ten Indian languages plus English. **Placement practice and other modes** includes passage translation with Mayura and optional interview practice.

## Run locally

Use Node.js 22.13 or newer. The app uses Node's built-in HTTP server and browser APIs. From the ReadBack directory, run `npm start` and open [ReadBack](http://127.0.0.1:3218/). Set `PORT` to use a different local port.

### Connect Sarvam

1. Open [API Keys in Indus](https://indus.sarvam.ai/key-management), choose your workspace and create a key named ReadBack. Copy the value immediately. Sarvam shows it only once.
2. If `.env` does not exist, copy `.env.example` to `.env`. Put the key after `SARVAM_API_KEY=` in `.env` and save. An environment variable of the same name takes precedence.
3. Refresh the page and follow the one-minute walkthrough above. Microphone access is optional. Record for up to 25 seconds or type an answer.
4. Without a key, use the offline sample under **Placement practice and other modes**.

## How the checks work

- [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/chat-completions) generates questions and compares answers with the passage. The server rejects generated quotes that do not occur verbatim in the passage. A matching quote confirms the words are present. Readers can use it to double-check the model’s interpretation.
- [Sarvam Dictate](https://docs.sarvam.ai/api-reference/dictate/clip) turns a spoken reading note into editable text. Open Add a page, choose Telugu, dictate, edit, and select Save for tomorrow’s recall. Return on the same browser the next day.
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

## Day 3 language checks

Tested on the [live app](https://readback-ldlz.onrender.com/) on 27 December 2026. Each row passed passage translation, speech generation, transcription into the expected script, and recall using the transcript. The reading screen returned **Well remembered** with the exact source sentence for all ten. These are single-sentence checks with synthetic speech. Accent coverage, pronunciation quality and full interface localization were outside this test.

| Language | Code | Result | Actual transcript |
|---|---|---|---|
| Hindi | hi-IN | Pass | सूर्य की रोशनी गर्मी प्रदान करती है, जो तरल पानी को जलवाष्प में बदल देती है। |
| Telugu | te-IN | Pass | సూర్యరశ్మి ద్రవ నీటిని నీటి ఆవిరిగా మార్చే వేడిని అందిస్తుంది. |
| Bengali | bn-IN | Pass | সূর্যালোক তাপ সরবরাহ করে যা তরল জলকে জলীয় বাষ্পে পরিণত করে। |
| Gujarati | gu-IN | Pass | સૂર્યપ્રકાશ ગરમી પૂરી પાડે છે જે પ્રવાહી પાણીને પાણીના વરાળમાં ફેરવે છે. |
| Kannada | kn-IN | Pass | ಸೂರ್ಯನ ಬೆಳಕು ದ್ರವ ನೀರನ್ನು ನೀರಿನ ಆವಿಯಾಗಿ ಪರಿವರ್ತಿಸುವ ಶಾಖವನ್ನು ಒದಗಿಸುತ್ತದೆ. |
| Malayalam | ml-IN | Pass | സൂര്യപ്രകാശം ദ്രവരൂപത്തിലുള്ള ജലത്തെ ജലവാതകമാക്കി മാറ്റുന്ന ചൂട് നൽകുന്നു. |
| Marathi | mr-IN | Pass | सूर्यप्रकाश उष्णता पुरवतो ज्यामुळे द्रवरूपी पाणी पाण्याच्या वाफेत बदलते। |
| Odia | od-IN | Pass | ସୂର୍ଯ୍ୟକିରଣ ଉତ୍ତାପ ଯୋଗାଏ ଯାହା ତରଳ ଜଳକୁ ଜଳ ବାଷ୍ପରେ ପରିଣତ କରେ। |
| Punjabi | pa-IN | Pass | ਸੂਰਜ ਦੀ ਰੌਸ਼ਨੀ ਗਰਮੀ ਪ੍ਰਦਾਨ ਕਰਦੀ ਹੈ, ਜੋ ਤਰਲ ਪਾਣੀ ਨੂੰ ਪਾਣੀ ਦੀ ਭਾਫ਼ ਵਿੱਚ ਬਦਲ ਦਿੰਦੀ ਹੈ। |
| Tamil | ta-IN | Pass | சூரிய ஒளி திரவ நீரை நீராவியாக மாற்றும் வெப்பத்தை வழங்குகிறது. |

### Repeat the check

1. Use this source sentence for every language: **Sunlight supplies heat that turns liquid water into water vapour.**
2. Open **Placement practice and other modes**, paste the source, select the answer language and choose **Translate passage**.
3. Return home, add the English sentence as a book page, select the same answer language and choose **Close the book**.
4. Record an explanation in the selected language, inspect the transcript, then choose **Check my understanding**. Verify the meaning and compare the quoted evidence with your source.
5. To replicate the automated audio input, send the translation to `POST /api/speech`, encode the returned WAV as WebM, and send it to `POST /api/transcribe`. Both calls use the selected locale in the `X-Language` header. Enter the resulting transcript in step 4. This isolates service behavior from microphone hardware.

## Sarvam Prism contradiction check

When the reading tutor flags a misconception in Close the Book or a placement interview, ReadBack sends the full answer, exact cited words and reading to Sarvam Prism through the Decisions API. Prism independently classifies the answer. A top probability below 0.75 triggers a second reading of the answer to check for partial credit. An unavailable verifier prompts a retry before a mistake can be saved.
