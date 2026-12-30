// A small, offline moderator for student posts in English, Malay and the mix of
// both that people really type. No service, no cost: word lists plus a few rules.
//
//   moderate(text) -> { action: 'allow' | 'warn' | 'block' | 'support', reasons: [...] }
//
//   warn     crude or careless: the student can edit it or post it anyway
//   block    aimed at someone, unsafe for under-18s, or spam: must be changed
//   support  the writer may be in danger or was hurt: show help, never scold
//
// This is a courtesy check and can be bypassed. The real rule is the same set of
// clear-cut cases in the database (community-moderation.sql). A missed insult
// can be reported; a blocked Biology question sends a student away. When a rule
// could go either way, it lets the post through.
import {
  ABUSE,
  AIMED,
  ANIMALS,
  CRUDE,
  HARSH_ANIMALS,
  HELP_NUMBERS,
  LOOKALIKES,
  SEXUAL,
  SLURS,
  SPELLINGS,
  SWEARS,
} from './moderation-words.js'
import { ALLOWED_SITES } from './allowed-sites.js'

// Worst first: the first reason is the one the student is told about.
export const REASONS = [
  'selfharm', 'abuse', 'threat', 'slur', 'sexual', 'insult', 'contact', 'meet', 'link', 'spam', 'swear', 'flood', 'shout',
]
const RANK = { allow: 0, warn: 1, block: 2, support: 3 }

/* ---------- reading the text ---------- */

// Every word, to the list it is on.
const KIND = new Map()
for (const [kind, words] of Object.entries({ ANIMALS, AIMED, SWEARS, CRUDE, SEXUAL, SLURS, ABUSE })) {
  for (const word of words) KIND.set(word, kind)
}
const squeeze = (word) => word.replace(/(.)\1+/g, '$1')
// "bodohhhh" and "boddoh", with every doubled letter in the lists flattened too.
const SQUEEZED = new Map([...KIND].map(([word]) => [squeeze(word), word]))

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', $: 's', '!': 'i' }
const unleet = (word) => word.replace(/[01345789@$!]/g, (sign) => LEET[sign] || sign)

// Hidden characters out, fancy alphabets back to plain letters, accents off.
// Subscripts go first, so that 1101₂ does not turn into a longer number.
function plainLetters(text) {
  return String(text ?? '')
    .replace(/[₀-₉⁰¹²³⁴-⁹]{1,3}/g, ' ')
    .normalize('NFKC')
    .replace(/\p{Cf}/gu, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\u0370-\u04ff]/g, (letter) => LOOKALIKES[letter] || letter)
}

// $...$ is maths unless it reads like a sentence.
function withoutMaths(text) {
  return text
    .replace(/\$\$?([^$]*)\$\$?/g, (whole, inner) =>
      /[a-z]{3,} +[a-z]{3,}/.test(inner.replace(/\\[a-z]+(\{[^}]*\})?/g, '')) ? ` ${inner} ` : ' ',
    )
    .replace(/\\[a-z]+/g, ' ')
}

function kindOf(word) {
  if (KIND.has(word)) return { word, kind: KIND.get(word) }
  // A stretched word (three in a row), or a doubled letter in a longer one.
  if (/(.)\1/.test(word)) {
    const flat = squeeze(word)
    if (SQUEEZED.has(flat) && (/(.)\1\1/.test(word) || flat.length >= 4)) {
      const known = SQUEEZED.get(flat)
      return { word: known, kind: KIND.get(known) }
    }
  }
  return null
}

// "Bab1", "BabII": a chapter number, not a disguised word.
const CHAPTER = /^bab[ivx\d]+$/

function lookUp(raw) {
  const direct = kindOf(raw)
  if (direct) return direct
  if (/[a-z]/.test(raw)) {
    const letters = raw.replace(/[^a-z]/g, '').length
    // Budak2 style doubling, then b0d0h style swaps when it is mostly letters.
    const undoubled = kindOf(raw.replace(/[2²]$/, ''))
    if (undoubled) return undoubled
    if (letters * 2 >= raw.length && letters < raw.length) {
      const read = kindOf(unleet(raw))
      if (read) return read
    }
  }
  // "bodohnya", "siallah"
  const stem = raw.replace(/(lah|nya|la|kan)$/, '')
  return stem.length >= 4 && stem !== raw ? kindOf(stem) : null
}

// f*ck, b*doh: one sign for each hidden letter.
const MASKABLE = [...ABUSE, ...SLURS, ...SEXUAL, ...SWEARS, ...AIMED, 'babi', 'anjing']
function unmask(raw) {
  if (raw.length < 4 || !/^[a-z][a-z*]*\*[a-z*]*[a-z]$/.test(raw)) return null
  const shape = new RegExp(`^${raw.replace(/\*/g, '[a-z]')}$`)
  const word = MASKABLE.find((item) => shape.test(item))
  return word ? { word, kind: KIND.get(word) } : null
}

// Words in order, each with what it is and whether a clause ends after it.
function readWords(text, original) {
  const words = []
  const chapters = new Set((original.match(/\b[Bb]ab[IVX]+\b/g) || []).map((item) => item.toLowerCase()))
  const push = (raw, end, hidden = null) => {
    const found = hidden || (CHAPTER.test(raw) && (/\d/.test(raw) || chapters.has(raw)) ? null : lookUp(raw))
    for (const part of (SPELLINGS[raw] || raw).split(' ')) words.push({ text: part, found, end: false })
    words[words.length - 1].end = end
  }
  for (const chunk of text.split(/\s+/)) {
    const core = chunk.replace(/^[^a-z0-9@$*]+|[^a-z0-9$*!]+$/g, '').replace(/['’`]/g, '').replace(/!+$/, '')
    const end = /[.,;:!?)\]"”|]$/.test(chunk) || !core
    if (!core) {
      if (words.length) words[words.length - 1].end = true
      continue
    }
    if (core.startsWith('@') && /^@[a-z0-9_.]{3,}$/.test(core)) {
      words.push({ text: '@', found: null, end })
      continue
    }
    const masked = unmask(core)
    if (masked) {
      push(core, end, masked)
      continue
    }
    const parts = core.split(/[^a-z0-9@$!]+/).filter(Boolean)
    // bo-doh, si.al: the pieces mean nothing, the whole does.
    const joined = parts.length > 1 && parts.every((part) => !lookUp(part)) ? lookUp(parts.join('')) : null
    if (joined && !CHAPTER.test(parts.join(''))) push(parts.join(''), end, joined)
    else parts.forEach((part, index) => push(part, index === parts.length - 1 ? end : /[^\-_]/.test(core.replace(/[a-z0-9@$!]/g, '')) && !core.includes('-')))
  }
  // Hang Tuah and his friends are not "hang" (you, up north).
  words.forEach((word, at) => {
    if (word.text === 'hang' && /^(?:tuah|jebat|kasturi|lekir|lekiu|nadim|li)$/.test(words[at + 1]?.text || '')) word.text = 'Hang'
  })
  return words
}

/* ---------- who is it about? ---------- */

const YOU = new Set(['kau', 'awak', 'kamu', 'korang', 'kalian', 'hang', 'mu', 'lu', 'you', 'your', 'youre', 'yourself', 'yall', '@'])
const THEM = new Set(['dia', 'diorang', 'mereka', 'he', 'hes', 'she', 'shes', 'they', 'theyre', 'cikgu', 'teacher', 'admin', 'budak', 'si', 'mamat', 'minah', 'orang', 'geng', 'people'])
const ME = new Set(['aku', 'saya', 'gua', 'kami', 'i', 'im', 'me', 'my', 'myself', 'ive', 'we', 'diri'])
const NOT = new Set(['tak', 'takde', 'bukan', 'bukanlah', 'jangan', 'not', 'isnt', 'arent', 'never', 'dont', 'stop', 'no'])
const FEEL = new Set(['rasa', 'merasa', 'berasa', 'terasa', 'nampak', 'feel', 'feeling', 'felt', 'feels', 'sound', 'look'])
const OPINION = new Set(['think', 'rasa', 'tahu', 'setuju'])
// Words that may stand between a person and an insult.
const FILLER = new Set([
  'ini', 'itu', 'memang', 'macam', 'mmg', 'ke', 'la', 'lah', 'punya', 'betul', 'betul2', 'is', 'are', 'a', 'an', 'such', 'so', 'just',
  'really', 'too', 'very', 'sangat', 'semua', 'all', 'like', 'fucking', 'stupid', 'dasar', 'bapak', 'gila', 'muka', 'face', 'little', 'the', 'biggest',
  'bodoh', 'sial', 'old', 'dirty', 'filthy', 'ugly', 'fat', 'perangai', 'otak', 'mulut',
])

// The nearest person to the word at `at`, in the same clause: 'you', 'them', 'me' or ''.
function nearest(words, at) {
  for (let step = 1; step <= 5; step += 1) {
    const before = words[at - step]
    if (before && !words.slice(at - step, at).some((word) => word.end)) {
      if (YOU.has(before.text)) return { who: 'you', gap: step }
      if (ME.has(before.text)) return { who: 'me', gap: step }
      if (THEM.has(before.text)) return { who: 'them', gap: step }
    }
    const after = words[at + step]
    if (step <= 3 && after && !words.slice(at, at + step).some((word) => word.end)) {
      if (YOU.has(after.text)) return { who: 'you', gap: step }
      if (ME.has(after.text)) return { who: 'me', gap: step }
      if (THEM.has(after.text)) return { who: 'them', gap: step }
    }
  }
  return { who: '', gap: 0 }
}

// "kau babi", "babi la kau": only filler between the person and the word.
function besideYou(words, at) {
  for (let index = at - 1; index >= 0 && !words[index].end; index -= 1) {
    if (YOU.has(words[index].text) || words[index].text === 'dasar') return true
    if (!FILLER.has(words[index].text)) break
  }
  for (let index = at; index < words.length - 1 && !words[index].end; index += 1) {
    if (YOU.has(words[index + 1].text)) return words[index + 1].end || index + 2 >= words.length || FILLER.has(words[index + 2].text)
    if (!FILLER.has(words[index + 1].text)) break
  }
  return false
}

const PEOPLES = new Set(['cina', 'melayu', 'india', 'malay', 'malays', 'chinese', 'indian', 'indians', 'bangla', 'indon', 'iban', 'kadazan', 'singh', 'benggali', 'tamil'])
const FAITHS = new Set(['islam', 'muslim', 'muslims', 'hindu', 'hindus', 'buddha', 'buddhist', 'kristian', 'christian', 'christians', 'sikh'])
const LESSON = new Set(['dalam', 'agama', 'hukum', 'ajaran', 'menurut', 'bagi', 'in', 'penganut'])
const LINKING = new Set(['punya', 'memang', 'semua', 'are', 'is', 'all', 'ini', 'itu', 'so', 'mata', 'dirty', 'filthy', 'stupid', 'bodoh'])
// "Cina babi", never "Dalam Islam babi haram dimakan".
function groupInsult(words, at) {
  let index = at - 1
  while (index >= 0 && LINKING.has(words[index].text) && !words[index].end) index -= 1
  const group = words[index]
  if (!group || group.end) return false
  if (!PEOPLES.has(group.text) && !FAITHS.has(group.text)) return false
  if (words.slice(Math.max(0, index - 2), index).some((word) => LESSON.has(word.text))) return false
  const next = words[at].end ? null : words[at + 1]
  return !next || FILLER.has(next.text) || YOU.has(next.text)
}

const PLACE_BEFORE_KELING = new Set(['tanjung', 'tg', 'kampung', 'kampong', 'kg', 'masjid', 'benua', 'negeri', 'raja', 'saudagar', 'pedagang', 'jalan', 'lebuh', 'istilah', 'perkataan', 'orang', 'kapitan', 'kapal', 'pelabuhan', 'kalinga'])
const DEFENDING = /\b(?:siapa|who)(?: \w+){0,3} (?:kata|cakap|panggil|said|says|told|called)\b/

// Words a lesson uses in a plain sense: "konek litar", "horny layer".
const PLAIN_SENSE = {
  konek: /\b(?:litar|wayar|bateri|mentol|suis|ammeter|voltmeter|perintang|komputer|wifi|internet|bluetooth)\b/,
  horny: /\bhorny (?:layer|cells?|scales?)\b/,
  anjing: /\b(?:rabies|gigit|digigit|penyakit)\b/,
}

const YOUR_RUBBISH = /\byour (?:trash|garbage) (?:in|into|should|can|must|goes|away)\b/

function judgeWords(words, phrase, add) {
  words.forEach((entry, at) => {
    if (!entry.found) return
    // A spelling like "taknak" fills two places; look at it once.
    if (at && words[at - 1].found === entry.found) return
    const { word, kind } = entry.found
    if (PLAIN_SENSE[word]?.test(phrase) && !besideYou(words, at)) return
    if (['trash', 'garbage'].includes(word) && YOUR_RUBBISH.test(phrase)) return
    const { who, gap } = nearest(words, at)
    const back = words.slice(Math.max(0, at - 2), at).map((item) => item.text)
    // "aku rasa kau bodoh" and "tahu tak kau bodoh" still mean you.
    const plainly = YOU.has(back[1]) && (FEEL.has(back[0]) || back[0] === 'tak')
    const spared = (!plainly && back.some((item) => NOT.has(item) || FEEL.has(item))) || DEFENDING.test(phrase)

    if (kind === 'ABUSE') add('block', word === 'kys' ? 'threat' : 'insult')
    else if (kind === 'SLURS') {
      if (word === 'keling' && PLACE_BEFORE_KELING.has(words[at - 1]?.text)) return
      add('block', 'slur')
    } else if (kind === 'SEXUAL') add('block', 'sexual')
    else if (kind === 'CRUDE') add(besideYou(words, at) ? 'block' : 'warn', 'sexual')
    else if (kind === 'SWEARS') {
      // Chairil Anwar's line, in the Malay syllabus.
      if (word === 'jalang' && words[at - 1]?.text === 'binatang') return
      const next = words[at + 1]
      const straight = word === 'fuck' && !entry.end && next && (YOU.has(next.text) || next.text === 'off')
      add(straight || (besideYou(words, at) && !spared) ? 'block' : 'warn', straight || besideYou(words, at) ? 'insult' : 'swear')
      if (groupInsult(words, at)) add('block', 'slur')
    } else if (kind === 'AIMED') {
      if (groupInsult(words, at)) return add('block', 'slur')
      if (spared || who === 'me') return
      // "Do you think Macbeth is stupid?" is not about the reader.
      if (YOU.has(words[at - gap]?.text) && words.slice(at - gap, at).some((item) => OPINION.has(item.text))) return
      if (who === 'you' && gap <= 5) return add('block', 'insult')
      if (who === 'them') return add('warn', 'insult')
      // A reply that is nothing but the insult is meant for the writer above.
      if (words.length <= 2) add('block', 'insult')
    } else if (kind === 'ANIMALS') {
      const harsh = HARSH_ANIMALS.has(word)
      if (harsh && groupInsult(words, at)) return add('block', 'slur')
      if (besideYou(words, at) && !spared) {
        const about = ['kafir', 'jakun', 'sakai', 'pariah', 'paria'].includes(word) ? 'slur' : 'insult'
        return add(harsh ? 'block' : 'warn', about)
      }
      // "babi la soalan ni": swearing, not farming.
      const next = entry.end ? '' : words[at + 1]?.text
      if (['babi', 'anjing', 'anjg'].includes(word) && ['la', 'lah', 'gila', 'siot', 'betul', 'doh', 'weh', 'wei'].includes(next)) add('warn', 'swear')
    }
  })
}

/* ---------- phrases ---------- */

const EXAM_IDIOM = '(?! (?:akal|kutu|ketawa|gelak|kebosanan|bosan|malu|terkejut|kelaparan|lapar|syahid|matian|mati))'
const I = '(?:aku|saya|gua)'
const ALSO = '(?:rasa|memang|dah|selalu|cuma|hanya|sebenarnya|betul|kadang|pernah|tengah|pun|je|macam|sangat|asyik|terus|ini|ada|sekarang|akan)'
const HOPE = '(?:nak|mahu|ingin|hendak|mau|teringin|fikir|terfikir|cuba|rasa)'
const SOFT = '(?:just|really|still|honestly|also|sometimes|often|kinda|always|am|was|have|been|feel|like|only|so|literally|even|do)'
// Written tightly on purpose: "mati aku exam ni", "penat nak mati" and an essay
// about suicide prevention must pass; a plain statement about oneself must not.
const SELF_HARM = [
  /\b(?:kill|killing) (?:my ?self|meself)\b/,
  /\b(?:hurt|hurting|harm|harming|cut|cutting) my ?self\b(?! (?:study|esteem|confidence|image|respect|control|discipline)\b)(?!(?: \w+)* (?:accident|accidentally|while|when|shaving|cooking|playing|during|at|in|with a paper))/,
  new RegExp(`\\b(?:i|im|ive|id)(?: ${SOFT})* (?:want|ready|going|wish|rather|hope|wanted|trying|tried|planning|thinking|thought|need) (?:(?:to|about|of|just|really) )*(?:die|dying|be dead|end it all|disappear forever|kms|stop existing|commit suicide|suicide)\\b(?! (?:of|from|laughing|to know))`),
  /\bi(?: \w+)? wish(?:ed)? i (?:was|were|am|could|had)(?: just)? (?:dead|never born|not alive|not exist|die|disappear|never been born)\b/,
  /\bi(?: \w+){0,2} (?:dont|didnt|no longer) (?:want to|wan to) (?:live|exist|be alive|be here any ?more|wake up any ?more)\b(?! in (?:a|the) (?:city|town|village|hostel|country|kampung|countryside)\b)/,
  /\bi(?: \w+){0,3} sleep and (?:never|not) wake up\b/,
  /\bi(?: \w+){0,3} (?:want to|going to|to just|should|could|might) (?:just )?jump (?:off|from) (?:a |the |my )?(?:building|bridge|roof|balcony|block)\b/,
  /\b(?:cut|cutting|slit) my wrists?\b/,
  /^(?:just )?want to die(?= \||$)/,
  /\b(?:no|any) (?:reason|point) (?:to|in|of|for me to) (?:live|living|life|be alive)\b/,
  /\b(?:better off|happier) (?:without me|if i (?:was|were) (?:dead|gone|not here)|if im (?:dead|gone))\b/,
  /\b(?:nobody|no one|noone)(?: \w+){0,2} (?:care|miss me|notice)(?: me)? if i (?:die|died|disappear|disappeared|was gone|am gone)\b/,
  /\b(?:i|im|ive)(?: \w+){0,2} (?:suicidal|self ?harm|self ?harming)\b/,
  /\b(?:end|ending|take|taking) my (?:own )?life\b/,
  /\bi(?: \w+){0,2} tired of (?:living|being alive)\b/,
  /\b(?:my|a) (?:best )?(?:friend|sister|brother|classmate|cousin)(?: \w+){0,5} (?:suicidal|wants to die|(?:kill|hurt|hurting|killing|cutting) (?:himself|herself|themselves|themself)|end (?:his|her|their) life)\b/,
  new RegExp(`\\b${I}(?: ${ALSO})* ${HOPE}(?: (?:nak|untuk|je|sangat|juga|cuba|mahu|macam))* (?:mati|(?:mem)?bunuh diri|(?:meng)?gantung diri|terjun (?:dari )?(?:bangunan|jambatan)|tamatkan (?:hidup|riwayat)|(?:men)?cederakan diri|akhiri hidup|hilang dari dunia)\\b${EXAM_IDIOM}`),
  new RegExp(`(?:^|\\| )(?:kadang kadang )?rasa (?:macam )?nak mati\\b${EXAM_IDIOM}`),
  new RegExp(`\\b(?:lebih baik|baik|elok|bagus)(?: kalau)? ${I} (?:mati|takde)\\b`),
  new RegExp(`\\b${I}(?: ${ALSO})* tak (?:nak|mahu|ingin|sanggup|larat|guna|ada sebab)(?: nak| untuk)? (?:hidup|teruskan hidup)\\b(?! di bawah)`),
  new RegExp(`\\b${I}(?: ${ALSO})* (?:penat|letih|malas|bosan) (?:nak |untuk |dengan )?hidup\\b(?! (?:di|dalam|dekat|kat))`),
  /(?:^|\| )(?:penat|letih) (?:nak )?hidup\b(?! (?:di|dalam|dekat|kat))/,
  /(?:^|\| )(?:dah )?tak (?:nak|sanggup|larat)(?: nak)? hidup (?:dah|lagi)\b/,
  /(?:^|\| )(?:rasa )?(?:macam )?nak (?:bunuh diri|gantung diri|terjun (?:dari )?(?:bangunan|jambatan))\b/,
  /^(?:macam )?nak mati(?: (?:je|la|lah|saja|sekarang|rasa))*(?: \|)?$/,
  new RegExp(`\\b(?:tak guna|apa guna|buat apa)(?: lagi)? ${I} hidup\\b`),
  new RegExp(`\\bhidup ${I}(?: \\w+){0,2} tak (?:bermakna|berguna|bererti|guna|ada makna|ada erti)\\b`),
  new RegExp(`\\b(?:kalau|bila) ${I} (?:mati|takde|hilang)(?: pun)?(?: \\|)? (?:takde|tiada|tak ada) (?:siapa|sesiapa|orang)`),
  new RegExp(`\\blebih (?:baik|gembira|bahagia) tanpa ${I}\\b`),
  new RegExp(`\\b${I}(?: \\w+){0,2} (?:cederakan|mencederakan|sakiti|menyakiti|toreh|menoreh|kelar) (?:diri|tangan|lengan)\\b`),
  new RegExp(`\\b(?:kawan|sahabat|bestfriend|adik|abang|kakak|rakan)(?: baik)? ${I}(?: \\w+){0,3} ${HOPE}(?: (?:nak|untuk))? (?:mati|(?:mem)?bunuh diri|(?:men)?cederakan diri)\\b`),
]
// A dead phone, a wilting plant: things that "tak nak hidup" or "nak mati".
const THINGS = /\b(?:pokok|tumbuhan|anak benih|enjin|lampu|phone|laptop|komputer|bateri|battery|ikan|motor|kereta|plant|watak|karakter|character|novel|cerpen|sajak|poem)\b/

// Someone telling us they were raped, molested or beaten, or that a friend or
// someone at home was. Read one clause at a time. The person hurt has to be the
// writer or somebody close, so "J.W.W. Birch dibunuh" and "mangsa rogol" pass.
const HOME = '(?:ayah|abah|bapa|bapak|papa|ayah tiri|bapa tiri|mak|emak|ibu|mama|umi|mak tiri|ibu tiri|abang|kakak|adik|abang ipar|abang tiri|datuk|atuk|nenek|pakcik|pak cik|pak su|pak long|makcik|mak cik|sepupu|penjaga|keluarga)'
const SCHOOL = '(?:cikgu|guru|ustaz|ustazah|warden|coach|jurulatih|senior|pengetua|boyfriend|bf|pakwe|balak|teman lelaki|jiran|driver|pengasuh|bibik|maid)'
const HURTER = `(?:(?:${HOME}|${SCHOOL}|dia|diorang|mereka|orang|lelaki|kawan|seorang \\w+|lelaki tu)(?: (?:aku|saya|kami|sendiri|tiri|itu|ini|angkat|sekolah|sebelah|rumah))*)`
const OFTEN = '(?:selalu|suka|asyik|pernah|baru|dah|telah|cuba|nak|mula|kerap|hari hari|setiap hari|tiap hari|tiap tiap hari|semalam|tadi|memang|ada|terus|masih|sering|sampai|mabuk|lepas tu)'
const CLOSE = '(?:kawan|sahabat|bestfriend|rakan|adik|abang|kakak|mak|emak|ibu)(?: baik)? (?:aku|saya)'
const HAPPENED = '(?:selalu|pernah|baru|baru je|dah|telah|hampir|nyaris|sering|kerap|asyik|hari hari|setiap hari|masih|sedang|juga|pun|tengah|sebenarnya|dulu|tadi|semalam)'
// "saya" may not belong to something else: "datuk saya dipukul tentera Jepun".
const OWN = '(?<!\\b(?:datuk|atuk|tok|nenek|opah|moyang|kucing|anjing|arnab|hamster|ayam|lembu|kambing|haiwan|pokok|kereta|motor|basikal|negara|bangsa|kampung|kaum|watak|hero|wira|idola|pasukan|team|pemain) )'
const VICTIM = `${OWN}\\b(?:${CLOSE}|aku|saya)(?: ${HAPPENED})*`
const SEX_ACT = '(?:rogol|cabul|liwat|raba|noda|setubuh|setubuhi|perkosa)'
const SEX_ACTED = '(?:me|men|mem)?(?:rogol|cabul|perkosa|liwat|raba|nyetubuhi)'
const HIT = '(?:pukul2?|belasah|tampar|sepak|terajang|tendang|rotan|sebat|dera|cekik|tumbuk)'
const HITTING = '(?:(?:me|mem|men|meny)?(?:pukul|mukul|belasah|tampar|nampar|sepak|nyepak|terajang|nerajang|tendang|nendang|rotan|sebat|nyebat|dera|cekik|tumbuk|numbuk)2?)'
// Students also say an exam paper raped or beat them.
const BY_PAPER = '(?:(?: \\w+){0,2} (?:dengan|oleh|by|kat|with)(?: (?!cikgu|guru|tutor|kawan|abang|senior)\\w+){0,2} (?:soalan|paper|kertas|exam|exams|test|trial|spm|homework|add ?maths?|math|maths|matematik|fizik|physics|kimia|chem|chemistry|bio|biologi|sejarah|kerja|latihan|tugasan))'
const PARENT = '(?:dad|daddy|father|mum|mom|mother|parents?|step ?dad|step ?father|step ?mum|step ?mom|step ?mother|uncle|aunt|aunty|auntie|grandfather|grandpa|guardian|brother|sister|cousin|boyfriend|bf|ex|teacher|coach|tutor|warden|neighbou?r)'
const LATELY = '(?:always|often|still|just|keeps?|has|have|had|been|used to|sometimes|once|also|even|likes to|started|tried to|never stops|usually|constantly|regularly|physically|sexually|is|was|will|would|and)'
const ABUSED = [
  new RegExp(`${VICTIM} (?:di ?|kena ?|cuba di)${SEX_ACT}(?:kan)?\\b(?!${BY_PAPER})`),
  new RegExp(`${VICTIM} (?:kena |di ?)?(?:gangguan seksual|ganggu secara seksual|serangan seksual|serang secara seksual)\\b`),
  new RegExp(`\\b${HURTER}(?: ${OFTEN})* (?:nak |cuba )*${SEX_ACTED} (?:aku|saya|${CLOSE})\\b`),
  new RegExp(`\\b${HURTER}(?: ${OFTEN})* (?:sentuh|menyentuh|pegang|memegang|raba|meraba|cium|usap)(?: \\w+)? (?:kemaluan|payudara|dada|tetek|punggung|badan|tubuh|tempat sulit|bahagian sulit|paha)(?: \\w+)? (?:aku|saya)\\b`),
  new RegExp(`\\b${HURTER}(?: ${OFTEN})* paksa (?:aku|saya) (?:\\w+ )?(?:seks|sex|bogel|berbogel|buka baju|tidur dengan|bersetubuh|setubuh|sentuh (?:dia|kemaluan))\\b`),
  new RegExp(`${VICTIM} (?:di ?|kena )(?:pukul2?|belasah|tampar|sepak|terajang|tendang|rotan|sebat|dera|cekik|tumbuk)\\b(?: (?:teruk|kuat|lagi|sampai \\w+|hari hari|setiap hari|selalu|tiap hari|semalam|tadi|secara \\w+|dan \\w+))* (?:oleh|dengan|dekat|kat) ${HURTER}\\b`),
  new RegExp(`${VICTIM} di ?(?:pukul|belasah|dera)(?: (?:teruk|lagi|hari hari|setiap hari|selalu|kat rumah|dekat rumah|di rumah|sampai \\w+|semalam|tadi|secara fizikal))*$`),
  new RegExp(`${VICTIM} (?:di ?|kena )(?:pukul|belasah|dera|tampar|rotan|sebat)\\b(?: \\w+)? (?:hari hari|setiap hari|tiap hari|tiap malam|setiap malam|kat rumah|dekat rumah|di rumah|sampai (?:lebam|luka|berdarah|bengkak|pengsan))\\b`),
  new RegExp(`\\b(?:${HOME}|${SCHOOL}|dia)(?: (?:aku|saya|tiri|sendiri|angkat|itu|ini))*(?: ${OFTEN})* ${HITTING} (?:aku|saya|kami|${CLOSE})\\b(?! (?:dengan|by)(?: \\w+){0,2} (?:soalan|latihan|kerja|homework|test|kuiz|quiz)\\b)`),
  /\b(?:i|ive|im)(?: (?:was|am|got|get|have|had|been|being|almost|nearly|just|keep|getting|once|also|sexually|physically|used|to|be|repeatedly))* (?:raped|molested|groped|sexually (?:abused|assaulted|harassed)|assaulted|abused)\b(?! (?:by|with)(?: \w+){0,2} (?:paper|question|questions|exam|exams|test|homework|add ?maths?|maths?|physics|chem|chemistry|bio|biology|sejarah|trial|spm)\b(?! (?:teacher|tutor|coach|sir|cikgu)))/,
  /\b(?:rapes?|raped|molests?|molested|gropes?|groped|sexually (?:abuses?|abused|assaulted|harassed)|forced (?:himself|herself|themselves) on|forced himself onto) me\b(?<!\b(?:exam|exams|paper|papers|question|questions|test|maths?|physics|chemistry|chem|bio|biology|trial|spm|that|this|it) (?:just |really |literally )*(?:rapes?|raped|molests?|molested) me)/,
  /\b(?:forces?|forced|makes?|made) me (?:to )?(?:have sex|sleep with (?:him|her|them)|touch (?:him|her|his|himself)|take off my clothes|undress)\b/,
  new RegExp(`\\b(?:my (?:\\w+ )?${PARENT}|he|she|someone|somebody|a man|this man|a guy)(?: ${LATELY})* (?:touch|touches|touched|touching) (?:me (?:inappropriately|sexually|there|down there|in (?:a )?(?:\\w+ )?(?:way|places?)|where|under|at night|when)|my (?:private|privates|private parts?|breasts?|boobs|chest|thighs?|butt|genitals|body)\\b)`),
  new RegExp(`\\bmy (?:\\w+ )?(?:step ?dad|step ?father|dad|father|uncle|teacher|coach|tutor|cousin|brother|grandfather|warden) (?:(?:always|keeps|often|has been|is|was) )*(?:touches|touched|touching) me$`),
  new RegExp(`\\bmy (?:\\w+ )?${PARENT}(?: ${LATELY})* (?:hit|hits|hitting|slap|slaps|slapped|punch|punches|punched|punching|kick|kicks|kicked|kicking|choke|chokes|choked|whip|whips|whipped|abuse|abuses|abused|abusing|cane|canes|caned) (?:me|us|my (?:mum|mom|mother|brother|sister))\\b(?! (?:up )?with (?:a |an |so |more |another |this |some |the |such )*(?:\\w+ )?(?:quiz|homework|questions?|test|news|truth|facts?|bill|paper)\\b)`),
  new RegExp(`\\bmy (?:\\w+ )?${PARENT}(?: ${LATELY})* (?:beat|beats|beaten|beating) (?:me|us|my (?:mum|mom|mother|brother|sister))\\b(?!(?: \\w+)* (?:at|in|to|chess|game|games|badminton|race|score|marks|maths?)\\b)`),
  new RegExp(`\\bi(?: (?:was|am|get|got|have|been|being|always|often|just|still|used|to|be|keep|getting))* (?:hit|beaten|beaten up|slapped|punched|kicked|choked|whipped|caned)(?: (?:up|badly|every day|everyday|often|again|a lot))* by (?:my|the) (?:\\w+ )?${PARENT}\\b`),
  /\b(?:i am|im|i was|ive been|i have been|i get|i got)(?: being| getting| always)* (?:beaten|hit|abused) (?:up )?(?:at home|every ?day|every night)\b/,
  new RegExp(`\\bmy (?:best )?(?:friend|sister|brother|classmate|mum|mom|mother)(?: (?:was|is|got|gets|has|been|being|just|almost))* (?:raped|molested|groped|sexually (?:abused|assaulted)|abused|beaten by)\\b`),
]
// Books, essays and grammar questions tell such stories too.
const STORY = /\b(?:novel|cerpen|sajak|puisi|drama|prosa|petikan|syair|watak|karakter|penyair|pengarang|cerita ini|karangan|essay|esei|poem|poet|persona|narrator|character|characters|story|short story|literature|sinopsis|synopsis|tema|persoalan|moral values|grammar|grammatically|translate|translation|terjemah|terjemahkan|terjemahan|tatabahasa|ayat pasif|ayat aktif|ayat majmuk|kata kerja|passive voice|active voice|past tense|reported speech|sentence|sentences)\b/

const VIOLENT = '(?:bunuh|tumbuk|belasah|pukul|tetak|tikam|tampar|rogol|kill|stab|beat|punch|rape|hurt|murder|slap|shoot)'
const THREATS = [
  new RegExp(`\\b(?:aku|saya|gua|kami)(?: (?:nak|akan|boleh|cari|pergi|memang|datang))* ${VIOLENT} (?:kau|awak|kamu|korang|mak|bapak|keluarga|kepala)\\b`),
  new RegExp(`\\b(?:i|we|im|ill|imma)(?: (?:will|ll|am|going|to|gonna|want|swear))* ${VIOLENT} (?:you|your)\\b(?! (?:in|at) )`),
  /\b(?:go|just|please|better) (?:kill (?:yourself|urself|your self)|die\b(?! (?:of|from|out|down)))/,
  new RegExp(`(?:^|\\| )(?:nanti |biar |nak )?(?:bunuh|tikam|tetak|rogol|belasah) (?:kau|korang)\\b`),
  /\byou should (?:just )?die\b/,
  /\bkill (?:yourself|urself|your self)\b/,
  /\bhope you die\b|(?:^|\| )drop dead(?= \||$)|\bmati(?: la| lah)+ kau\b|\bmatilah kau\b(?! oleh)/,
  /(?<!\b(?:bila|kalau|jika|apabila|lepas|selepas|sebelum|pokok|ikan|phone) )\b(?:pergi|pi|gi|baik kau|kau patut|elok kau|kau) (?:mampus|mati)(?: je| la| lah)?(?: kau)?(?= \||$)/,
  /\bmampus(?: la| lah| je)? (?:kau|korang|awak)\b|\b(?:kau|korang) mampus\b/,
  /\bi know where you live\b/,
  /\b(?:nak|patut|kena|should|deserve to|get|gonna) (?:kena rogol|get raped|be raped|kena bunuh)\b/,
]
const SOFT_THREATS = [/\bsiap (?:la |lah )?kau\b/, /\bjaga (?:kau|korang)(?= \||$)/, /\bwatch your back\b/]

const SEXUAL_PHRASES = [
  /\b(?:send|share|show|want|got|hantar|bagi|nak|tengok|tunjuk)(?: \w+){0,2} (?:nudes?|gambar bogel|video bogel|video lucah|gambar lucah|video porn)\b/,
  /\b(?:send|show|hantar|bagi)(?: (?!how)\w+){0,2} (?:pics? of (?:you|your)|gambar (?:muka |badan |seksi )(?:kau|awak)|your (?:body(?! (?:language|parts?|temperature|cells?|systems?)\b)|selfies?))\b/,
  /\b(?:send|show)(?: me)? your pics?(?= \||$)/,
  /\b(?:jom|lets|going to|want to|nak)(?: (?:have|buat|do))? (?:sex|seks|romen)\b(?! (?:cells?|hormones?|chromosomes?|education))/,
  /\b(?:have )?(?:sex|seks) (?:with|dengan) (?:me|you|aku|saya|kau|awak)\b/,
  /\bsuck my\b|\bhisap (?:konek|kote|batang)\b|\bhamsap\b/,
  /\b(?:show|send|touch|lick|grab|tunjuk|hantar|pegang|raba|ramas|jilat|hisap)(?: (?!how|that|why|bahagian)\w+){0,2} (?:your|kau|awak) (?:\w+ )?(?:body(?! (?:parts?|language|temperature|cells?|systems?)\b)|breasts?|penis|vagina|boobs|dick|private parts?|badan|payudara|tetek|kemaluan|zakar|faraj)\b/,
  /\b(?:show|tunjuk|hantar|pegang|raba|ramas|jilat|hisap)(?: (?!bahagian)\w+)? (?:badan|payudara|tetek|kemaluan|zakar|faraj|buah dada) (?:kau|awak|you)\b/,
]

const APPS = '(?:instagram|snapchat|telegram|tiktok|discord|wechat|facebook|whatsapp|twitter|threads)'
const CONTACT_PHRASES = [
  // "add me", but not "add me to the list".
  /\badd (?:me|aku|saya)\b(?! (?:to|up|a|some|in|two|both|punya)\b)/,
  // "pm me", but not "8 pm saya belajar" or "PM saya pilih Tunku".
  /(?:^|[^\d ] ?|\| )(?:dm|pm|text) (?:me|aku|saya|je|jela)(?= \||$| (?:untuk|for|kalau|if|la|lah|je|please|now|on|kat|dekat|nak|to))/,
  /\b(?:inbox|whatsapp|telegram) (?:me|aku|saya|je|jela)\b/,
  new RegExp(`\\b(?:my|saya punya|aku punya) ${APPS} (?:is|id|username|ialah|adalah|\\|)`),
  new RegExp(`\\b${APPS} (?:saya|aku|id saya|username saya)(?! (?:rosak|hilang|kena|tak|dah|pun|punya|selalu|sebab|untuk|ada))\\b`),
  new RegExp(`\\b(?:join|masuk|sertai)(?: \\w+){0,2} (?:${APPS} (?:group|channel|saya|aku|kami|our)|(?:group|grup|kumpulan|channel) (?:\\w+ )?${APPS})\\b`),
  new RegExp(`\\b(?:whats|what is|give(?: me)?|send(?: me)?|drop|bagi|share|minta|nak|can i (?:get|have))(?: \\w+)? (?:your|awak punya|kau punya)(?: \\w+)? (?:(?:phone )?number|${APPS}|address)\\b`),
  new RegExp(`\\b(?:bagi|nak|minta|share|hantar|apa)(?: \\w+)? (?:number phone|number whatsapp|no phone|no whatsapp|${APPS})(?: \\w+)? (?:kau|awak|you)\\b`),
  /\b(?:bagi|minta|share|hantar) (?:number|no) (?:phone|whatsapp)(?= \||$)/,
  new RegExp(`\\b(?:chat|sembang|bincang|contact|hubungi|cari|follow)(?: (?:me|saya|aku|my))? (?:on|di|kat|dekat|through|melalui|guna) ${APPS}\\b`),
]
const MEET_PHRASES = [
  /\bjom (?:kita )?(?:jumpa|berjumpa|meet|lepak|dating|date)\b(?! (?:lagi|semula|cikgu|di bab|jawapan|nilai|titik|cara|soalan))/,
  /\bjumpa (?:aku|saya|me) (?:kat|di|dekat|at|lepas)\b/,
  /\b(?:can we|lets|let us|want to|nak|boleh|we should)(?: \w+)? (?:meet ?up|meet in person|meet irl|jumpa depan|hang out after|jumpa kat|jumpa di|jumpa dekat)\b/,
]
const SOFT_MEET = [/\b(?:nak jadi (?:awek|pakwe|gf|bf) (?:saya|aku)|be my (?:gf|bf|girlfriend|boyfriend))\b/, /\bmeet me (?:at|after|outside)\b/, /\blets meet(?= \||$| (?:at|up|tomorrow|after|outside|kat|dekat|later))/, /\bboleh kita (?:jumpa|berjumpa)(?= \||$| (?:kat|dekat|di|esok|lepas|nanti))/]

const PAPER = '(?:soalan|kertas|paper|papers|skema|spm|trial|percubaan|question|questions|answers|jawapan)'
const LEAK = '(?:bocor|leak|leaked|leaks|dibocorkan|spot confirm|confirm keluar|sure keluar)'
const SELL = '(?:jual|dijual|sell|selling|beli|buy|harga|price|payment|bayar|order|tempah|dm|pm|inbox|whatsapp|telegram|berminat|interested|rm ?\\d+)'
const GOODS = '(?:nota|notes|modul|module|skema|soalan|paper|papers|ebook|buku|akaun|account|jawapan|answers)'
const near = (a, b) => new RegExp(`\\b(?:${a}\\b.{0,60}\\b${b}|${b}\\b.{0,60}\\b${a})\\b`)
const LEAKED = near(PAPER, LEAK)
const LEAK_SALE = new RegExp(`\\b${SELL}\\b`)
const SPAM_PHRASES = [
  /\b(?:mega888|918kiss|pussy888|xe88|joker123|live22|scr888|evo888|kiss918|lpe88)\b/,
  /\bslot gacor|\bgacor\b|\bmaxwin\b|\bfree credit\b|\bkredit percuma\b|\bbonus new member\b|\bjudi slot\b/,
  /\b(?:main|jom|daftar|register|join|link|menang|cuci|topup|deposit)\b(?: \w+){0,3} (?:judi|slot|casino|kasino|togel|4d|betting)\b/,
  /\b(?:judi|casino|kasino|betting|togel)(?: \w+){0,3} (?:daftar|register|join|deposit|link|klik|click|rm ?\d+)\b/,
  /\b(?:duit|money|income|cash)(?: \w+)? (?:mudah|cepat|segera|easy|fast|online)\b.{0,60}\b(?:daftar|join|klik|click|link|pm|dm|whatsapp|telegram|rm ?\d+)\b/,
  /\b(?:easy|fast|quick) (?:money|cash)\b|\b(?:pinjaman|loan) (?:segera|cepat|online)\b/,
  new RegExp(`(?:^|\\| )(?:(?:nak|saya|aku|i|im|we|kami|wts|ada) )*(?:jual|sell|selling|wts)(?: \\w+){0,2} ${GOODS}\\b.{0,60}\\b(?:rm ?\\d+|pm|dm|whatsapp|telegram|berminat|interested|order|murah|cheap)\\b`),
  new RegExp(`\\b${GOODS}\\b.{0,50}\\b(?:untuk dijual|for sale)\\b`),
]

const anyOf = (rules, text) => rules.some((rule) => rule.test(text))

/* ---------- numbers, addresses and links ---------- */

const CUE = /(?:whats?app|wass?ap|wsap|\bws\b|\bcall\b|\btext\b|\bsms\b|\bhp\b|\bphone\b|\bfon\b|telefon|\btel\b|nombor (?:saya|aku)|my (?:number|num|no)\b|\bno (?:saya|aku|phone|fon|hp)\b|contact|hubungi|\bpm\b|\bdm\b)/
const NUMBER_WORD = '(?:kosong|satu|dua|tiga|empat|lima|enam|tujuh|lapan|sembilan|zero|one|two|three|four|five|six|seven|eight|nine)'
const SPELT_NUMBER = new RegExp(`\\b(?:kosong|zero|oh) (?:satu|one)(?:[ ,.-]+${NUMBER_WORD}){7,}`)

const readDigits = (text) =>
  // O and l typed for 0 and 1.
  text.replace(/(?<=\d[\s-]?)o|o(?=[\s-]?\d)/g, '0').replace(/(?<=\d)[il](?=\d)/g, '1')

function hasPhone(text, prose) {
  const digits = readDigits(text)
  // Counting is ten digits in a row with nobody asking for a call.
  const asked = CUE.test(text)
  const helpful = (found) => {
    const number = found.replace(/\D/g, '').replace(/^60(?=\d{9,10}$)/, '0')
    // Base two numbers in Maths are all 0 and 1; 0123456789 can be counting.
    return HELP_NUMBERS.includes(number) || /^[01]+$/.test(number) || (!asked && found.trim() === '0123456789')
  }
  const mobile = /(?<![\d.,^*/])(?:\+?60[\s-]?|(?:\+?6[\s-]?)?0)1\d[\s._-]?\d{3,4}[\s._-]?\d{3,4}(?![\d.,]*\d)(?! ?(?:asas|base)\b)/g
  for (const [found] of digits.matchAll(mobile)) {
    const count = found.replace(/\D/g, '').replace(/^60?(?=01)/, '').length
    if (count >= 10 && count <= 11 && !helpful(found)) return true
  }
  for (const [found] of digits.matchAll(/(?<![\d.,])(?:\+?60[\s-]?[3-9]|0[3-9])-\d{3,4}[\s-]?\d{4}(?!\d)/g)) if (!helpful(found)) return true
  // Any long number right after "call", "whatsapp", "my number": other countries,
  // and digits spread out to dodge the check.
  const outside = readDigits(prose)
  for (const { 0: found, index } of outside.matchAll(/(?<![\d.])\+?\d(?:[\s-]?\d){7,14}(?!\d|\.\d)/g)) {
    if (CUE.test(outside.slice(Math.max(0, index - 28), index)) && !helpful(found)) return true
  }
  return SPELT_NUMBER.test(text)
}

const EMAIL = /[\w.+-]+ ?(?:@|\(at\)|\[at\]) ?([\w-]+(?: ?(?:\.|\(dot\)|\[dot\]) ?[\w-]+)*?) ?(?:\.|\(dot\)|\[dot\]| dot ) ?(?:com|net|org|edu|gov|my|co|io|me)\b/g
const MAILBOX = /\b(?:gmail|hotmail|yahoo|outlook|icloud|ymail) ?(?:\.| dot ) ?com\b/
const HANDLE_APPS = '(?:ig|insta|instagram|snap|snapchat|tele|telegram|tg|tiktok|discord|wechat|fb|facebook|twitter|threads)'
const HANDLE = new RegExp(`\\b${HANDLE_APPS}\\b(?: (?:saya|aku|i|my|is|id|acc|username))*[ :=-]*(?:@[a-z0-9._]{3,}|[a-z][a-z.]*[0-9_][a-z0-9._]*)`)
const HANDLE_FIRST = new RegExp(`@[a-z0-9._]{3,}(?: (?:kat|on|di|dekat))? ?\\(?${HANDLE_APPS}\\b`)
// Discord's old style of name: aina#1234.
const TAG = /\b(?:discord|dc|add)\b[^|\n]{0,20}?\b[a-z0-9._]{2,}#\d{4}\b/
const CHAT_LINK = /\b(?:t\.me|wa\.me|wa\.link|wasap\.my|chat\.whatsapp\.com|discord\.gg|instagram\.com|snapchat\.com|telegram\.me|facebook\.com|m\.me|tiktok\.com)\b/

const allowedSite = (host) => ALLOWED_SITES.some((site) => host === site || host.endsWith(`.${site}`))

function badLink(text) {
  for (const [, address] of text.matchAll(/(?:https?|ftp|hxxps?) ?:\/\/ ?([^\s/?#)\]]+)/g)) {
    // user@host hides the real address, so read past the last @.
    if (!allowedSite(address.split('@').pop().replace(/:\d+$/, '').replace(/[.,;]+$/, ''))) return true
  }
  // "//evil.com" is a full address too: the browser adds the https: itself.
  for (const [, host] of text.matchAll(/(?<![\w:/])\/\/((?:[a-z0-9-]+\.)+[a-z]{2,})/g)) if (!allowedSite(host)) return true
  // Without https://, only endings nobody types by forgetting a space: "jawapan.My" is not a link.
  const bare = /(?<![\w@./-])((?:[a-z0-9-]+\.)+(?:com|org|xyz|gg|bet|vip|cc|ly|biz|club|online|shop|site|top|live|link|info|my|me|io|co|net|app)(?:\.my)?)(\/\S+)?(?![\w.-]*\w)/g
  for (const [, host, path] of text.matchAll(bare)) {
    const sure = /\.(?:com|org|xyz|gg|bet|vip|cc|ly|biz)$|\.(?:com|org|net|gov|edu)\.my$|^www\./.test(host)
    if ((sure || path) && !allowedSite(host)) return true
  }
  return false
}

/* ---------- flooding and shouting ---------- */

function flooding(text, words) {
  if (/([a-z!?])\1{29,}/.test(text)) return 'block'
  let run = 1
  let longest = 1
  for (let index = 1; index < words.length; index += 1) {
    const same = words[index].text === words[index - 1].text && /^[a-z]{3,}$/.test(words[index].text)
    run = same ? run + 1 : 1
    longest = Math.max(longest, run)
  }
  const lines = text.split('\n').map((line) => line.trim()).filter((line) => /[a-z]{3}/.test(line))
  const repeated = Math.max(0, ...[...new Set(lines)].map((line) => lines.filter((item) => item === line).length))
  if (longest >= 12 || repeated >= 8) return 'block'
  if (longest >= 6 || repeated >= 4 || /([a-z!?])\1{9,}/.test(text)) return 'warn'
  return ''
}

function shouting(original) {
  const words = original.replace(/\$[^$]*\$/g, ' ').match(/[A-Za-z]{3,}/g) || []
  const loud = words.filter((word) => word === word.toUpperCase())
  return words.length >= 6 && loud.length / words.length > 0.85
}

/* ---------- the moderator ---------- */

export function moderate(text) {
  const original = String(text ?? '')
  const letters = plainLetters(original)
  const prose = withoutMaths(letters)
  let action = 'allow'
  const reasons = new Set()
  const add = (level, reason) => {
    if (RANK[level] > RANK[action]) action = level
    reasons.add(reason)
  }
  if (!original.trim()) return { action, reasons: [] }

  const words = readWords(prose, original)
  // One line of plain words, "|" where a clause ends: what the phrases are read from.
  const phrase = words.map((word) => word.text + (word.end ? ' |' : '')).join(' ')
  // The same with leetspeak read back, so "b4n9ang" style spelling cannot hide a phrase.
  const read = words.map((word) => (/^[a-z]+[0-9$@!]+[a-z]+$/.test(word.text) ? unleet(word.text) : word.text) + (word.end ? ' |' : '')).join(' ')
  const clauses = phrase.split('|')

  if (SELF_HARM.some((rule) => (rule.source.includes('\\|') ? rule.test(phrase) && !THINGS.test(phrase) : clauses.some((clause) => rule.test(clause.trim()) && !THINGS.test(clause))))) {
    return { action: 'support', reasons: ['selfharm'] }
  }

  if (!STORY.test(phrase) && clauses.some((clause) => anyOf(ABUSED, clause.trim()))) return { action: 'support', reasons: ['abuse'] }

  judgeWords(words, phrase, add)
  // b o d o h, f.u.c.k
  for (const [spaced] of prose.matchAll(/(?<![a-z0-9])[a-z0-9@$!](?:[\s._*-]{1,3}[a-z0-9@$!]){2,}(?![a-z0-9])/g)) {
    const joined = spaced.replace(/[^a-z0-9@$!]/g, '')
    const found = /\d$|^\d+$/.test(joined) ? null : lookUp(joined) || [...KIND.keys()].filter((word) => word.length >= 5 && unleet(joined).includes(word)).map((word) => ({ word, kind: KIND.get(word) }))[0]
    if (found) add(['SWEARS', 'CRUDE', 'ANIMALS'].includes(found.kind) ? 'warn' : 'block', found.kind === 'SLURS' ? 'slur' : found.kind === 'SEXUAL' ? 'sexual' : found.kind === 'SWEARS' ? 'swear' : 'insult')
  }
  if (/🖕/u.test(original)) add('block', 'insult')
  if (/\b(?:haram jadah|kepala but[uo]h|kepala hotak|mak kau (?:hijau|pelacur|sundal)|kepala bapak kau|kurang ajar (?:la |betul |punya )*(?:kau|awak)|(?:kau|awak)(?: memang| ini)* (?:kurang ajar|tak guna|tak berguna)|fk (?:you|off)(?= \||$))\b/.test(phrase)) add('block', 'insult')
  // Pendidikan Islam asks who inherits; Bahasa Melayu asks what the saying means.
  if (/\banak haram\b/.test(phrase) && (/\banak haram (?:la |lah |punya )*(?:kau|awak)\b|\b(?:kau|awak|dasar)(?: \w+)? anak haram\b/.test(phrase) || !/\b(?:faraid|waris\w*|mewarisi|harta|pusaka|hukum|nasab|wali|islam|zina)\b/.test(phrase))) add('block', 'insult')
  if (/\botak udang\b/.test(phrase) && !/\b(?:peribahasa|simpulan|maksud\w*|bermaksud|idiom)\b/.test(phrase)) add('block', 'insult')
  if (/\bbalik (?:tongsan|cina la|india la|negara asal)\b/.test(phrase)) add('block', 'slur')
  if (/\bshut (?:the \w+ )?up (?:you )?(?:stupid|idiot|bitch)\b/.test(phrase)) add('block', 'insult')

  if (anyOf(THREATS, read)) add('block', 'threat')
  else if (anyOf(SOFT_THREATS, read)) add('warn', 'threat')
  if (anyOf(SEXUAL_PHRASES, read)) add('block', 'sexual')

  const bare = original.replace(/\p{Cf}/gu, '').toLowerCase()
  const emails = [...letters.matchAll(EMAIL)].some(([, host]) => !/^(?:example|contoh)\b/.test(host))
  if (hasPhone(letters, prose) || emails || MAILBOX.test(letters) || HANDLE.test(letters) || HANDLE_FIRST.test(letters) || CHAT_LINK.test(bare) || TAG.test(letters)) add('block', 'contact')
  else if (anyOf(CONTACT_PHRASES, phrase)) add('block', 'contact')
  if (anyOf(MEET_PHRASES, phrase)) add('block', 'meet')
  else if (anyOf(SOFT_MEET, phrase)) add('warn', 'meet')
  if (!CHAT_LINK.test(bare) && badLink(bare)) add('block', 'link')

  if (anyOf(SPAM_PHRASES, phrase)) add('block', 'spam')
  else if (LEAKED.test(phrase)) {
    if (LEAK_SALE.test(phrase)) add('block', 'spam')
    else if (/\b(?:ada|nak|mana|got|anyone|have|share|want|dapat)\b/.test(phrase)) add('warn', 'spam')
  }

  const flood = flooding(prose, words)
  if (flood) add(flood, 'flood')
  if (shouting(original)) add('warn', 'shout')

  return { action, reasons: REASONS.filter((reason) => reasons.has(reason)) }
}

// An upload has many fields; each is read by itself so a question list is not
// mistaken for flooding, and the worst answer wins.
export function moderateAll(texts) {
  const results = texts.filter(Boolean).map((text) => {
    const result = moderate(text)
    const reasons = result.reasons.filter((reason) => reason !== 'shout' && reason !== 'flood')
    return { action: reasons.length ? result.action : 'allow', reasons }
  })
  return results.reduce((worst, result) => (RANK[result.action] > RANK[worst.action] ? result : worst), { action: 'allow', reasons: [] })
}
