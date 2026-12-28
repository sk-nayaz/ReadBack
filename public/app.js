const el = id => document.getElementById(id)
const sampleItems = [
  {
    en: 'Why did Mira move the seedlings indoors?',
    hi: 'मीरा पौधों को घर के अंदर क्यों ले गई?',
    te: 'మీరా మొక్కలను ఇంట్లోకి ఎందుకు తీసుకెళ్లింది?',
    quote: 'Mira moved the seedlings indoors to protect them from the frost.'
  },
  {
    en: 'Where did she put the pots the next morning?',
    hi: 'अगली सुबह उसने गमले कहाँ रखे?',
    te: 'మరుసటి ఉదయం మీరా కుండలను ఎక్కడ పెట్టింది?',
    quote: 'The next morning she lined up the pots beside a sunny window.'
  },
  {
    en: 'How did she tell when the plants needed water?',
    hi: 'वह कैसे पता लगाती थी कि पौधों को पानी की ज़रूरत है?',
    te: 'మొక్కలకు నీరు అవసరమని మీరా ఎలా తెలుసుకుంది?',
    quote: 'She pressed a finger into the soil and watered only the pots that felt dry.'
  }
]
const sampleText = sampleItems.map(item => item.quote).join(' ')
const habitText = 'A habit is easier to start when the first step takes little effort. To read more, leave an open book on your pillow before you go to work. At bedtime the book reminds you to read, and you can begin without searching for it.'
let teaching = false
let explanation = ''
const statuses = {
  misconception: 'A misconception to correct', correct: 'Well remembered', partial: 'Almost there', missed: 'One to revisit',
  uncertain: 'Insufficient evidence', compare: 'How close were you?'
}
const storageKey = 'readback.review.v1'
const playback = new Audio()
let configured = false
let livePassage = ''
let saved = []
let questions = []
let results = []
let index = 0
let reviewing = false
let recording
let busy = false
let verdict
let canSave = true

try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]')
  saved = stored.filter(item => item?.question && item.quote && item.lang)
} catch {
  canSave = false
}

function save() {
  el('count').textContent = saved.length
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved))
    canSave = true
  } catch {
    canSave = false
  }
}

function notify(message = '') {
  el('notice').textContent = message
}

function show(name) {
  playback.pause()
  document.querySelectorAll('section').forEach(section => section.hidden = section.id !== name)
  notify(canSave ? '' : 'Local storage unavailable. Review cards may disappear when you refresh.')
  window.scrollTo(0, 0)
}

function lock(value) {
  busy = value
  document.querySelectorAll('button,select').forEach(control => control.disabled = value)
  el('passage').readOnly = value
  el('answer').readOnly = value || !el('feedback').hidden
}

async function run(label, action) {
  if (busy) return
  playback.pause()
  lock(true)
  notify(label)
  try {
    await action()
    if (el('notice').textContent === label) notify()
  } catch (error) {
    notify(error.message || 'Please retry.')
  } finally {
    lock(false)
  }
}

async function request(path, lang, data) {
  const audio = data instanceof Blob
  const response = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'X-Language': lang, 'Content-Type': audio ? data.type : 'application/json' },
    body: audio ? data : JSON.stringify(data)
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Request failed. Please retry.')
  return result
}

// Original short readings paired with suggested textbook sections.
const path = [
  ['DBMS','Database indexes','Read about B+ trees in Database System Concepts. Look for the cost of faster reads.',
   'Think of a library catalogue. An index on a student ID lets a database locate matching rows without scanning the entire table. A B+ tree keeps keys sorted, so it also supports range searches. The trade-off is extra storage and extra work on writes, because inserting a row also requires updating the index.'],
  ['OS','Deadlock','Read the deadlocks chapter of Operating System Concepts. Trace which lock each thread holds.',
   'Thread A holds the printer lock and waits for the scanner lock. Thread B holds the scanner lock and waits for the printer lock. Neither can proceed because each needs a resource the other will not release. Requiring every thread to acquire the printer lock before the scanner lock prevents this circular wait.'],
  ['Networks','Reliable delivery','Read about reliable data transfer in Computer Networking: A Top-Down Approach. Track a lost acknowledgement.',
   'A sender transmits one packet and waits for an acknowledgement. If the acknowledgement is lost, the sender cannot tell whether the packet arrived. It retransmits the packet after a timeout. A sequence number lets the receiver recognise a duplicate and acknowledge it again without delivering the same data twice.'],
  ['OOP','Polymorphism','Read about interfaces in Head First Java. Find what changes when you add a new implementation.',
   'A checkout calls pay on a Payment interface. A card and a wallet implement pay differently. At runtime the actual object determines which implementation runs. The checkout depends only on the interface, so adding another payment method does not require changing the checkout logic.'],
  ['DSA','Binary search','Read about binary search in Grokking Algorithms. Identify the assumption behind each step.',
   'Binary search compares a target with the middle element of a sorted array. If the target is smaller, the middle element and everything to its right can be discarded. Each comparison roughly halves the remaining search space, giving logarithmic search time. Without sorted order, discarding that half could lose the target.']
]
const progressKey = 'readback.placements.v1'
let completed = new Set()
try { completed = new Set(JSON.parse(localStorage.getItem(progressKey) || '[]')) } catch {}
const topic = el('topic')
function roadmap() {
  const selected = topic.value || '0'
  topic.replaceChildren(...path.map(([subject,title], i) =>
    new Option((completed.has(subject) ? '✓ ' : '') + (i+1) + ' · ' + subject + ' — ' + title, i)),
    new Option('My own reading', 'custom'))
  topic.value = selected
  el('done').textContent = path.filter(([subject]) => completed.has(subject)).length + ' / 5 practised'
}
roadmap()
let custom = ''
topic.onchange = () => {
  el('passage').value = path[topic.value]?.[3] ?? custom
  updatePassage()
}
function interview() {
  const passage = el('passage').value.trim()
  if (!passage) return notify('Choose a reading or paste a book section first.')
  const lang = el('language').value
  run('Preparing a question from your reading…', async () => {
    const {question} = await request('interview', 'en-IN', {passage, stage:'open'})
    const base = {mock:true, passage, question, lang:'en-IN', subject:path[topic.value]?.[0]}
    startSession([{...base,lang}, {...base}, {...base}])
  })
}
el('mock').onclick = interview
el('playModel').onclick = () => listen(el('english').textContent, 'en-IN')

function updatePassage() {
  const text = el('passage').value
  el('road').hidden = el('mock').hidden = !configured
  const n = path.findIndex(row => row[3] === text)
  topic.value = n < 0 ? 'custom' : String(n)
  if (configured && n < 0) custom = text
  el('guide').textContent = path[n]?.[2] || 'Paste a book section or import a page for a custom interview.'
  const sample = [sampleText, habitText].includes(text.trim())
  el('length').textContent = text.length + ' / 4,000'
  el('source').textContent = sample ? (text.trim() === habitText ? 'Sample · Building a reading habit' : 'Sample · Mira’s garden') : 'Up to 4,000 characters'
  if (n >= 0) el('source').textContent = 'ReadBack original · ' + path[n][0]
  el('sample').hidden = configured && n >= 0
  el('input-tools').hidden = !configured
  el('translation').hidden = true
  el('teach').hidden = !configured
  el('begin').className = configured ? 'link' : 'primary'
  el('sample').textContent = sample ? 'Clear passage' : 'Use sample'
  el('mode').textContent = configured
    ? 'Live practice sends your text and recorded answers to Sarvam. Use material you can share.'
    : 'Sample mode · Compare your answers with the text yourself. No API credits used.'
  el('setup').hidden = !el('toggleMode').hidden
}

function startSession(items, review = false, teach = false) {
  teaching = teach
  explanation = ''
  questions = items
  reviewing = review
  index = 0
  results = []
  renderQuestion()
}

function teachBack() {
  const passage = el('passage').value.trim()
  if (!passage) return notify('Paste a paragraph or choose the sample.')
  const lang = el('language').value
  const prompts = {
    'en-IN': ['Teach me like I’m new to this. What’s the main idea, and why does it matter?', '', 'When and how will you put this idea into practice?'],
    'hi-IN': ['मुझे ऐसे समझाइए जैसे मैं पहली बार यह पढ़ रहा हूँ। मुख्य विचार क्या है और यह क्यों मायने रखता है?', '', 'आप यह विचार कब और कैसे आज़माएँगे?'],
    'te-IN': ['నేను దీని గురించి మొదటిసారి వింటున్నానని అనుకోండి. ఇందులో ముఖ్యమైన ఆలోచన ఏమిటి? అది ఎందుకు ముఖ్యం?', '', 'ఈ ఆలోచనను మీరు ఎప్పుడు, ఎలా ఆచరణలో పెడతారు?'],
    'bn-IN': ['মূল ধারণাটি কী এবং কেন তা গুরুত্বপূর্ণ?', '', 'এই ধারণাটি কখন এবং কীভাবে কাজে লাগাবেন?'],
    'gu-IN': ['મુખ્ય વિચાર શું છે અને તે કેમ મહત્વનો છે?', '', 'આ વિચારનો ઉપયોગ તમે ક્યારે અને કેવી રીતે કરશો?'],
    'kn-IN': ['ಮುಖ್ಯ ವಿಚಾರ ಏನು ಮತ್ತು ಅದು ಏಕೆ ಮುಖ್ಯ?', '', 'ಈ ವಿಚಾರವನ್ನು ಯಾವಾಗ ಮತ್ತು ಹೇಗೆ ಬಳಸುತ್ತೀರಿ?'],
    'ml-IN': ['പ്രധാന ആശയം എന്താണ്? അത് എന്തുകൊണ്ട് പ്രധാനമാണ്?', '', 'ഈ ആശയം എപ്പോൾ എങ്ങനെ പ്രയോഗിക്കും?'],
    'mr-IN': ['मुख्य कल्पना काय आहे आणि ती का महत्त्वाची आहे?', '', 'ही कल्पना तुम्ही कधी आणि कशी वापराल?'],
    'od-IN': ['ମୁଖ୍ୟ ଧାରଣା କଣ ଓ ଏହା କାହିଁକି ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ?', '', 'ଏହି ଧାରଣାକୁ କେବେ ଓ କିପରି ବ୍ୟବହାର କରିବେ?'],
    'pa-IN': ['ਮੁੱਖ ਵਿਚਾਰ ਕੀ ਹੈ ਅਤੇ ਇਹ ਕਿਉਂ ਮਹੱਤਵਪੂਰਨ ਹੈ?', '', 'ਇਸ ਵਿਚਾਰ ਨੂੰ ਤੁਸੀਂ ਕਦੋਂ ਅਤੇ ਕਿਵੇਂ ਵਰਤੋਗੇ?'],
    'ta-IN': ['முக்கிய கருத்து என்ன? அது ஏன் முக்கியமானது?', '', 'இந்தக் கருத்தை எப்போது எப்படி நடைமுறைப்படுத்துவீர்கள்?']
  }[lang]
  startSession(prompts.map(question => ({ question, passage, lang })), false, true)
}

function begin() {
  const passage = el('passage').value.trim()
  const lang = el('language').value
  if (!passage) return notify('Paste a passage or choose “Use sample”.')
  if (!configured) {
    if (passage !== sampleText) {
      el('setup').open = true
      return notify('Connect Sarvam for your own passage or choose “Use sample”.')
    }
    return startSession(sampleItems.map(item => ({
      question: item[lang.split('-')[0]] || item.en, quote: item.quote, lang: item[lang.split('-')[0]] ? lang : 'en-IN', passage
    })))
  }
  run('Writing three questions…', async () => {
    const { items } = await request('questions', lang, { passage })
    startSession(items.map(item => ({ ...item, passage, lang })))
  })
}

function renderQuestion() {
  const current = questions[index]
  show('practice')
  el('progress').textContent = teaching ? ['1 / 3 · Explain', '2 / 3 · Go deeper', '3 / 3 · Apply'][index]
    : 'Question ' + (index + 1) + ' of ' + questions.length
  el('meter').replaceChildren(...questions.map((_, n) => {
    const segment = document.createElement('i')
    if (n <= index) segment.className = 'on'
    return segment
  }))
  el('locale').textContent = { 'hi-IN': 'हिन्दी', 'te-IN': 'తెలుగు', 'en-IN': 'English', 'bn-IN': 'বাংলা', 'gu-IN': 'ગુજરાતી', 'kn-IN': 'ಕನ್ನಡ', 'ml-IN': 'മലയാളം', 'mr-IN': 'मराठी', 'od-IN': 'ଓଡ଼ିଆ', 'pa-IN': 'ਪੰਜਾਬੀ', 'ta-IN': 'தமிழ்' }[current.lang]
  el('question').lang = current.lang
  el('question').textContent = current.question
  el('answer').value = ''
  el('answer').lang = current.lang
  el('answer').readOnly = false
  el('actions').hidden = false
  el('feedback').hidden = true
  el('exit').textContent = reviewing ? '← Review list' : '← Passage'
  el('check').textContent = configured ? 'Check answer' : 'Compare answer'
  el('skip').hidden = teaching && index !== 2
  el('skip').textContent = teaching ? 'Skip plan' : 'I don’t remember'
  if (teaching) el('check').textContent = index === 2 ? 'Save for tomorrow' : 'Share explanation'
  document.querySelectorAll('.voice').forEach(button => button.hidden = !configured)
  el('help').textContent = configured
    ? 'Record up to 25 seconds or type. You can edit the transcript before checking it. Text and recordings go to Sarvam.'
    : 'Sample mode · Type your answer, then check it against the passage.'
  if (teaching && index === 2) {
    el('record').hidden = true
    el('help').textContent = 'Your plan and a source line stay in Review on this device.'
  }
  el('englishRetry').hidden=true
  el('retry').textContent = 'Try again'
  el('model').hidden = true
  if (current.mock) {
    el('progress').textContent = ['1 / 3 · Explain','2 / 3 · English retry','3 / 3 · Follow-up'][index]
    el('question').lang = 'en'
    el('locale').textContent = 'Answer in ' + el('locale').textContent
    el('skip').hidden = true
    el('check').textContent = 'Get feedback'
    if (index === 1) el('help').textContent = 'Answer the same question in English from memory. Record up to 25 seconds or type.'
  }
  if (current.reading) {
    el('progress').textContent = current.challenge ? 'Delayed recall' : 'Book closed'
    el('skip').hidden = true
    el('check').textContent = 'Check my understanding'
    el('help').textContent = 'Explain from memory. Type or record, then check your transcript.'
  }
  el('question').focus({ preventScroll: true })
}

function sameCard(a, b) {
  return a.question === b.question && a.quote === b.quote && a.lang === b.lang
}

function updateSaved(item, keep) {
  saved = saved.filter(card => !sameCard(card, item))
  if (keep) {
    const { question, quote, lang } = item
    saved.push({ question, quote, lang, due: Date.now() + 86400000 })
  }
  save()
}

function feedback(status, note) {
  verdict = status
  const current = questions[index]
  el('verdict').textContent = statuses[status]
  el('note').textContent = note
  el('hearNote').hidden = !configured || !note
  el('quote').textContent = current.quote
  el('answer').readOnly = true
  el('actions').hidden = true
  el('record').hidden = true
  el('feedback').hidden = false
  el('later').hidden = status !== 'compare'
  el('next').textContent = status === 'compare' ? 'Got it' : index + 1 === questions.length ? 'Finish →' : 'Next →'
  if (!current.reading && !teaching && status !== 'compare') updateSaved(current, status !== 'correct')
  el('help').textContent = !canSave ? 'Local storage unavailable. Review cards last for this visit only.'
    : status === 'compare' ? 'Choose “Review later” to save this question on this device.'
    : status !== 'correct' ? 'Saved for review on this device.' : ''
  notify()
  el('verdict').focus()
}

function checkAnswer() {
  const current = questions[index]
  const answer = el('answer').value.trim()
  if (!answer) return notify('Add a response first.')
  if (current.reading) return assessReading(current,answer)
  if (current.mock) return run('Checking against the reading…', async () => {
    const result = await request('interview', current.lang, {
      passage:current.passage, question:current.question, answer
    })
    current.quote = result.quote
    if (index === 1) questions[2].question = result.followup
    el('model').hidden = false
    el('english').textContent = result.english
    feedback(result.status, result.note)
    el('next').textContent = ['Try in English →','Follow-up →','Finish →'][index]
  })
  if (teaching && index === 2) return finishLesson(answer)
  if (teaching) return run('Thinking about your explanation…', async () => {
    const result = await request('teach', current.lang, {
      passage: current.passage, question: current.question, answer, previous: index ? explanation : ''
    })
    if (index === 0) {
      explanation = answer
      questions[1].question = result.followup
    }
    current.quote = result.quote
    feedback('taught', result.note)
    el('verdict').textContent = 'What I understood'
    el('next').textContent = index ? 'Make a plan →' : 'Follow-up →'
    el('help').textContent = ''
  })
  if (!configured) return feedback('compare', 'Compare the meaning of your answer with the line below.')
  run('Checking the answer…', async () => {
    const result = await request('feedback', current.lang, { ...current, answer })
    feedback(result.status, result.note)
  })
}

function finishLesson(plan) {
  const quote = questions[0].quote
  if (plan) {
    saved.push({question: plan, quote, lang: questions[0].lang, plan: true, due: Date.now() + 86400000})
    save()
  }
  show('finish')
  el('new').textContent = 'New passage →'
  el('summary').textContent = plan ? 'Come back tomorrow and check your plan in Review.' : 'You explained the idea and answered a follow-up.'
  const cards = [card({question: explanation, quote}, 'In your words', false)]
  if (plan) cards.push(card({question: plan, quote: questions[1].quote}, 'My next step', false))
  el('results').replaceChildren(...cards)
}

function advance(remembered) {
  if (verdict === 'compare') updateSaved(questions[index], !remembered)
  results.push(remembered)
  index++
  if (index < questions.length) return renderQuestion()
  show('finish')
  const total = results.filter(Boolean).length
  el('summary').textContent = total + ' of ' + results.length + ' remembered. ' +
    (total === results.length ? 'All caught up.' : 'Revisit the saved questions in Review.')
  if (questions[0].mock) {
    const conceptCorrect = results[0] || results[1]
    const concepts = Number(conceptCorrect) + Number(results[2])
    const subject = questions[0].subject
    if (subject) {
      completed.add(subject)
      roadmap()
      try { localStorage.setItem(progressKey, JSON.stringify([...completed])) }
      catch { notify('Roadmap progress lasts for this visit only.') }
    }
    el('summary').textContent = (subject || 'Custom reading') + ' interview complete. ' + concepts + ' of 2 concepts recalled. Revisit the source lines below.'
    el('results').replaceChildren(card(questions[1], results[1] ? (results[0] ? 'Explained in English' : 'Corrected on retry') : results[0] ? 'Recalled on the first attempt' : 'Practise again', false),
      card(questions[2], results[2] ? 'Follow-up understood' : 'Revisit the follow-up', false))
    if (conceptCorrect) {
      updateSaved(questions[0], false)
      updateSaved(questions[1], false)
    }
    el('new').textContent = 'Back to reading →'
    return
  } else el('new').textContent = 'New passage →'
  el('results').replaceChildren(...questions.map((item, n) =>
    card(item, results[n] ? 'Remembered' : 'Saved for review', false)))
}

function card(item, label, interactive) {
  const article = document.createElement('article')
  article.className = 'card'
  const heading = document.createElement('h3')
  heading.textContent = item.question
  heading.lang = item.lang
  const caption = document.createElement('div')
  caption.className = 'kicker'
  caption.textContent = item.plan ? 'Action plan · ' + label : label
  article.append(caption, heading)
  if (interactive) {
    const row = document.createElement('div')
    row.className = 'row'
    const practice = document.createElement('button')
    practice.textContent = 'Practice →'
    practice.onclick = () => startSession([{ ...item, passage: item.quote }], true)
    const remove = document.createElement('button')
    remove.className = 'link'
    remove.textContent = 'Remove'
    remove.onclick = () => { updateSaved(item, false); review() }
    if (item.plan) {
      const evidence = document.createElement('blockquote')
      evidence.textContent = item.quote
      article.append(evidence)
      remove.textContent = 'Mark done'
    } else row.append(practice)
    row.append(remove)
    article.append(row)
  } else {
    const quote = document.createElement('blockquote')
    quote.textContent = item.quote
    article.append(quote)
  }
  return article
}

function review() {
  show('saved')
  el('clear').hidden = !saved.length
  el('reviewInfo').textContent = saved.length
    ? 'Plans, questions and source lines are stored in this browser.'
    : 'Questions you miss will appear here for another try.'
  el('cards').replaceChildren(...saved.map(item => card(item,
    item.due <= Date.now() ? 'Due today' : 'Review ' + new Date(item.due).toLocaleDateString(undefined, {month:'short',day:'numeric'}), true)))
}

function listen(text, lang = questions[index].lang) {
  run('Preparing audio…', async () => {
    const result = await request('speech', lang, { text })
    playback.src = 'data:audio/wav;base64,' + result.audio
    await playback.play()
  })
}

async function record(note = false) {
  const button = el(note ? 'dictate' : 'record')
  if (recording) {
    if (recording.state === 'recording') recording.stop()
    return
  }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
    return notify('Recording is unavailable here. Type your answer instead.')
  const lang = note ? el('noteLang').value : questions[index].lang
  playback.pause()
  lock(true)
  let stream
  let timer
  try {
    stream = await navigator.mediaDevices.getUserMedia({audio:true})
    const type = ['audio/webm','audio/mp4','audio/ogg'].find(t => MediaRecorder.isTypeSupported(t))
    if (!type) throw new Error()
    recording = new MediaRecorder(stream, {mimeType:type})
    const parts = []
    recording.ondataavailable = event => parts.push(event.data)
    let seconds = 25
    timer = setInterval(() => {
      seconds--
      button.textContent = 'Stop · ' + seconds + 's'
      if (seconds <= 0 && recording?.state === 'recording') recording.stop()
    }, 1000)
    recording.onstop = () => {
      clearInterval(timer)
      stream.getTracks().forEach(track => track.stop())
      recording = null
      button.textContent = note ? 'Dictate a reading note' : 'Record answer'
      lock(false)
      run('Transcribing…', async () => {
        const data = await request(note ? 'dictate' : 'transcribe', lang, new Blob(parts, {type}))
        const answer = el(note ? 'newText' : 'answer')
        const combined = (answer.value + ' ' + (note ? data.text : data.transcript)).trim()
        if (combined.length > answer.maxLength) throw new Error('Your answer is too long. Shorten it and record again.')
        answer.value = combined
        notify(note ? 'Edit your note, then save it for tomorrow.' : 'Check the transcript before sending.')
      })
    }
    recording.start()
    button.disabled = false
    button.textContent = 'Stop · 25s'
    notify('Recording…')
  } catch {
    clearInterval(timer)
    stream?.getTracks().forEach(track => track.stop())
    recording = null
    lock(false)
    notify('Microphone unavailable. You can still type an answer.')
  }
}

el('home').onclick = el('back').onclick = () => openDesk()
el('exit').onclick = () => questions[index]?.reading ? openDesk() : reviewing ? review() : show('start')
el('review').onclick = review
el('clear').onclick = () => {
  if (!confirm('Remove all saved questions from this browser?')) return
  saved = []
  save()
  review()
}
el('sample').onclick = () => {
  const box = el('passage')
  box.value = [sampleText, habitText].includes(box.value.trim()) ? '' : configured ? habitText : sampleText
  updatePassage()
  box.focus()
}
el('passage').oninput = updatePassage
el('toggleMode').onclick = () => {
  if (configured) livePassage = el('passage').value
  configured = !configured
  el('passage').value = configured ? livePassage : sampleText
  el('toggleMode').textContent = configured ? 'Practice with the offline sample' : 'Return to live practice'
  notify()
  updatePassage()
}
el('translate').onclick = () => run('Translating passage…', async () => {
  const text = el('passage').value.trim()
  if (!text) throw new Error('Enter a passage first.')
  if (text.length > 1000) throw new Error('Choose a passage of up to 1,000 characters to translate.')
  const result = await request('translate', el('language').value, { text })
  el('translation').textContent = result.text
  el('translation').hidden = false
})
el('import-page').onclick = () => el('page-file').click()
el('page-file').onchange = () => {
  const file = el('page-file').files[0]
  el('page-file').value = ''
  if (!file) return
  run('Reading your book page…', async () => {
    if (file.size > 3000000) throw new Error('Choose an image smaller than 3 MB.')
    const result = await request('document', el('language').value, file)
    el('passage').value = result.text
    updatePassage()
    if (result.truncated) notify('Imported the first 4,000 characters. Review the text before practicing.')
  })
}
el('begin').onclick = begin
el('teach').onclick = teachBack
el('record').onclick = () => record()
el('dictate').onclick = () => record(true)
el('hear').onclick = () => listen(el('question').textContent, questions[index].mock ? 'en-IN' : questions[index].lang)
el('hearNote').onclick = () => listen(el('note').textContent)
el('skip').onclick = () => teaching ? finishLesson('') : feedback('missed', questions[index].lang === 'te-IN'
  ? 'కింద ఉన్న వాక్యాన్ని చదివి, గుర్తు చేసుకుని మళ్లీ సమాధానం చెప్పండి.'
  : questions[index].lang === 'hi-IN'
  ? 'नीचे दी गई पंक्ति पढ़ें, फिर याद करके जवाब दें।'
  : 'Read the source line once, then try again from memory.')
el('check').onclick = checkAnswer
el('retry').onclick = renderQuestion
el('later').onclick = () => advance(false)
el('next').onclick = () => questions[index]?.reading ? nextReading() : advance(['correct','compare'].includes(verdict))
el('again').onclick = () => startSession(questions, reviewing, teaching)
el('new').onclick = () => {
  if (questions[0].mock) return openDesk()
  el('passage').value = ''
  updatePassage()
  show('start')
  el('passage').focus()
}
el('count').textContent = saved.length
el('passage').value = sampleText
el('begin').disabled = true
try {
  const response = await fetch('/api/status')
  configured = (await response.json()).configured
  if (configured && el('passage').value === sampleText) el('passage').value = path.find(([subject]) => !completed.has(subject))?.[3] || path[0][3]
  el('toggleMode').hidden = !configured
} catch {
  notify('Unable to reach the server. Sample mode is available.')
}
updatePassage()
el('begin').disabled = false

const originalPages = [
  {id:'democracy',book:'Sample reading',section:'Democracy',text:'In a democracy, people have a say in how they are governed. They can elect representatives and question their decisions. Imagine a town choosing how to spend its budget. Residents can debate a new park, vote for a council, and later ask how the money was spent.'},
  {id:'socialism',book:'Sample reading',section:'Socialism',text:'Socialism is a family of ideas about who should own and control the things used to produce goods and services. One example is a bakery owned by its workers. Together they can decide what to make and how to share the earnings. Socialists differ on how widely this model should apply.'}
]
const libraryKey = 'readback.library.v1'
const legacyPages = path.map(([subject,title,,text])=>({id:subject,book:'ReadBack reader',section:title,text}))
let library = {pages:[], memories:[], selected:'DBMS',lang:'en-IN', visits:{}}
try { Object.assign(library, JSON.parse(localStorage.getItem(libraryKey) || '{}')) } catch {}
function persistLibrary() {
  try {localStorage.setItem(libraryKey,JSON.stringify(library));return true}
  catch {notify('Browser storage is unavailable. This session will last until you close the page.')}
}
const pages = () => [...originalPages,...library.pages]
const selectedPage = () => pages().find(p=>p.id===library.selected) || originalPages[0]
const dueMemories = () => library.memories.filter(m=>m.due<=Date.now())
function nextReview(days) {
  const date = new Date()
  date.setHours(0,0,0,0)
  date.setDate(date.getDate()+days)
  return date.getTime()
}
function unreadPage(){
  return [...library.pages,...originalPages].find(p=>!library.visits[p.id])
}
function nextReading(){
  if(questions[index]?.challenge){const next=dueMemories()[0];return next ? closeBook(next) : openDesk()}
  const next=unreadPage()
  if(next){library.selected=next.id;persistLibrary();openDesk()}
  else el('addPage').click()
}
function openDesk(){
  el('loadingDesk').hidden=true
  show('desk')
  const current = selectedPage()
  el('shelf').replaceChildren(...pages().map(p=>new Option(p.book+' · '+p.section+(library.visits[p.id]?' ✓':''),p.id)))
  el('shelf').value=current.id
  el('readingTitle').textContent=current.section
  el('readingBook').textContent=current.book
  el('pageText').textContent=current.text
  el('readerLang').value=library.lang
  el('journal').open=false
  const due=dueMemories().length
  el('pageText').hidden=el('closeBook').hidden=!!due
  el('resumePage').hidden=!due
  el('due').hidden=!due
  el('due').textContent='Try today’s memory challenge · '+due
  el('entries').replaceChildren(...library.memories.map(m=>{
    const entry=document.createElement('p')
    const page=[...pages(),...legacyPages].find(p=>p.id===m.page)
    entry.textContent=[page.book+' · '+page.section,m.claim && 'You said “'+m.claim+'”','From the book: '+m.quote,m.progress,'Next recall · '+new Date(m.due).toLocaleDateString()].filter(Boolean).join('\n')
    return entry
  }))
  if (!library.memories.length) el('entries').textContent='Your first recall will appear here.'
}
el('readerLang').replaceChildren(...Array.from(el('language').options,o=>new Option(o.text,o.value)))
el('readerLang').onchange=()=>{library.lang=el('readerLang').value;persistLibrary()}
el('shelf').onchange=()=>{library.selected=el('shelf').value;persistLibrary();openDesk()}
el('placement').onclick=()=>show('start')
el('englishRetry').onclick=()=>{questions[index].lang='en-IN';renderQuestion()}
el('cancelPage').onclick=openDesk
el('noteLang').replaceChildren(...Array.from(el('language').options,o=>new Option(o.text,o.value)))
el('addPage').onclick=()=>{show('add');el('noteLang').value=library.lang;el('bookName').value=selectedPage().book==='ReadBack reader'?'':selectedPage().book;el('pageName').value='';el('newText').value=''}
el('scan').onclick=()=>el('scanFile').click()
el('scanFile').onchange=()=>{
  const file=el('scanFile').files[0]
  el('scanFile').value=''
  if(file) run('Reading the page…',async()=>{
    if(file.size>3000000) throw new Error('Choose a JPEG or PNG under 3 MB.')
    const result=await request('document',library.lang,file)
    el('newText').value=result.text
    notify('Check the imported text before saving.'+(result.truncated?' Only the first 4,000 characters fit.':''))
  })
}
el('storePage').onclick=()=>savePage(false)
el('saveNote').onclick=()=>savePage(true)
function savePage(schedule){
  const book=el('bookName').value.trim(),section=el('pageName').value.trim(),text=el('newText').value.trim()
  if(!text || (!schedule && (!book || !section))) return notify('Add a title, a page or section, and some text.')
  const page={id:crypto.randomUUID(),book:schedule && (!book || book==='Sample reading')?'My notes':book,section:section || text.slice(0,48),text}
  if(schedule){
    library.memories.push({id:crypto.randomUUID(),page:page.id,lang:el('noteLang').value,
      question:'What is the main idea of the passage?',successes:0,claim:'',quote:text,
      progress:'Saved for tomorrow',due:nextReview(1)})
  }
  library.pages.push(page);library.selected=page.id;openDesk();persistLibrary()
  if(schedule && canSave) notify('Reading note saved for tomorrow’s recall on this device.')
}
function closeBook(memory){
  const page=memory?[...pages(),...legacyPages].find(p=>p.id===memory.page):selectedPage()
  startSession([{reading:true,challenge:!!memory,memoryId:memory?.id,page:page.id,lang:memory?.lang || library.lang,passage:page.text,
    question:memory?.question || 'With the book closed, explain the main idea and one detail that supports it.'}])
}
el('resumePage').onclick=()=>{el('resumePage').hidden=true;el('pageText').hidden=el('closeBook').hidden=false}
el('closeBook').onclick=()=>closeBook()
el('due').onclick=()=>{const memory=dueMemories()[0];if(memory)closeBook(memory)}
async function assessReading(current,answer){
  return run('Comparing your explanation with the page…',async()=>{
    const result=await request('recall',current.lang,{passage:current.passage,question:current.question,answer})
    current.quote=result.quote
    let memory=library.memories.find(m=>m.id===current.memoryId)
    if (!memory && result.status!=='uncertain'){
      memory={id:crypto.randomUUID(),page:current.page,question:result.followup,successes:0,claim:'',quote:result.quote,due:nextReview(1)}
      library.memories.push(memory)
      current.memoryId=memory.id
    }
    if(memory && result.status!=='uncertain'){
      if(result.claim && !memory.claim) {memory.claim=result.claim;memory.quote=result.quote;memory.question=result.followup}
      const delayed=current.challenge && memory.due<=Date.now() && !current.attempted
      if(delayed) memory.successes=result.status==='correct'?memory.successes+1:0
      memory.progress=result.status==='correct'?(delayed?'Recalled independently':memory.claim?'Corrected during practice':'Explained today'):statuses[result.status]
      memory.due=nextReview(delayed && result.status==='correct'?[3,7,14][Math.min(memory.successes-1,2)]:1)
    }
    current.attempted=true
    library.visits[current.page]=Date.now()
    feedback(result.status,result.note)
    el('model').hidden=false
    el('english').textContent=result.english
    el('help').textContent=memory?memory.progress+' · Next recall '+new Date(memory.due).toLocaleDateString():result.note
    el('next').textContent=current.challenge ? (dueMemories().length?'Next memory challenge →':'Back to reading →') : unreadPage()?'Read next page →':'Add your next page →'
    el('englishRetry').hidden=current.lang==='en-IN'
    el('retry').textContent='Explain again'
    persistLibrary()
  })
}
openDesk()
