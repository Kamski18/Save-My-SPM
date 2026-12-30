// Word lists for the moderator (moderation.js), in English, Malay and the
// spellings students use in chat. Plain words only, one meaning per list.
//
// These lists hold offensive words on purpose: they exist to keep them off the
// feed. Before adding one, ask whether a textbook could use it. If it could,
// it belongs in AIMED or ANIMALS (only counted when pointed at someone), and it
// needs a "must pass" example in moderation.cases.js.

const list = (text) => text.trim().split(/\s+/)

// Never fine here, whoever they are aimed at.
export const ABUSE = list(`
  pukimak pukimakkau kimak pkmk pkimak puki cibai cibei ceebai cibay cheebye chibai
  lancau lanciao lanjiao kanina kaninabu motherfucker mofo cunt twat asshole arsehole
  dickhead bajingan bangsat ngentot kontol memek pundek pundeh thevidiya thevdiya
  sohai haramjadah lahanat kys dumbfuck fucktard
`)

// Insults about race, religion or sexuality.
export const SLURS = list(`
  nigger niggers nigga niggas gook gooks wetback kike keling faggot faggots
  fag fags pondan bapok bapuk tranny
`)

export const SEXUAL = list(`
  bokep pornhub xvideos xnxx hentai milf blowjob handjob cumshot dildo horny ngewe
  kongkek melancap konek pepek cipap burit
`)

// Crude, but not always meant badly: a nudge, not a block.
export const CRUDE = list(`tetek butoh boobs boob tits porn porno sangap sexy`)

// Swearing at a hard question is human. Swearing at a person is not.
export const SWEARS = list(`
  fuck fucks fucking fucked fucker fuk fuq fck fxck fvck phuck fcking fking wtf stfu shit shitty shits
  bullshit bitch bitches bastard bastards slut sluts whore whores ass
  sial sialan siall sioll celaka cilaka pantat jubur sundal jalang
`)

// Insults that are fine about oneself or a question, not about someone.
export const AIMED = list(`
  bodoh bodo bodow bdoh bdh bongok bangang bengap bengong bingai bahlul bahalul bebal
  tolol goblok goblog gblk dungu sengal stupid stoopid stupidest idiot idiots idiotic moron
  morons imbecile dumb dumbass dumbest retard retarded loser losers pathetic worthless
  useless barua
`)

// Ordinary words (animals, weather, body size) that turn into insults only when
// they sit right beside a person: "kau babi", "you pig".
export const ANIMALS = list(`
  babi anjing anjg pig pigs dog dogs beruk monyet monkey lembu cow keldai donkey kerbau
  lembab lembap ugly hodoh gemuk fat sampah trash garbage jakun sakai kafir jahanam
  laknat betina pariah paria gay
`)
// Of those, the ones bad enough to stop.
export const HARSH_ANIMALS = new Set(list(`
  babi anjing anjg pig pigs beruk sampah trash garbage jakun sakai kafir betina pariah paria
`))

// Chat spellings, written out before any phrase is looked for.
export const SPELLINGS = {
  nk: 'nak', nakk: 'nak', sy: 'saya', sya: 'saya', saye: 'saya', ak: 'aku', akuu: 'aku',
  mcm: 'macam', mcam: 'macam', cam: 'macam', dh: 'dah', sudah: 'dah', idup: 'hidup', hdup: 'hidup',
  xnak: 'tak nak', xnk: 'tak nak', taknak: 'tak nak', tknk: 'tak nak', xmau: 'tak nak', xmahu: 'tak nak',
  x: 'tak', tk: 'tak', tidak: 'tak', xde: 'takde', xda: 'takde', takda: 'takde',
  ko: 'kau', kaw: 'kau', kao: 'kau', engkau: 'kau', awk: 'awak', korg: 'korang',
  u: 'you', ur: 'your', r: 'are', yg: 'yang', mmg: 'memang', btl: 'betul',
  jmpa: 'jumpa', jmp: 'jumpa', gmbr: 'gambar', gmbar: 'gambar', bnuh: 'bunuh', mampos: 'mampus', dkt: 'dekat', dgn: 'dengan',
  org: 'orang', ni: 'ini', tu: 'itu', sape: 'siapa', sapa: 'siapa', spe: 'siapa',
  wasap: 'whatsapp', wassap: 'whatsapp', whatsap: 'whatsapp', wsap: 'whatsapp',
  tele: 'telegram', insta: 'instagram', ig: 'instagram', snap: 'snapchat', fb: 'facebook',
  nombor: 'number', nmbr: 'number', fon: 'phone', telefon: 'phone', hp: 'phone',
  gonna: 'going to', wanna: 'want to', plz: 'please', pls: 'please', hrga: 'harga', soaln: 'soalan',
}

// Letters from other alphabets that look like ours.
export const LOOKALIKES = {
  а: 'a', в: 'b', с: 'c', ԁ: 'd', е: 'e', ё: 'e', һ: 'h', і: 'i', ї: 'i', ј: 'j', к: 'k', ӏ: 'l',
  м: 'm', н: 'h', о: 'o', р: 'p', ѕ: 's', т: 't', у: 'y', х: 'x',
  α: 'a', β: 'b', ε: 'e', η: 'n', ι: 'i', κ: 'k', ν: 'v', ο: 'o', ρ: 'p', τ: 't', υ: 'u', χ: 'x',
}

// Links students may share. A name also covers its subdomains (en.wikipedia.org).
export const ALLOWED_SITES = [
  'youtube.com', 'youtu.be', 'wikipedia.org', 'khanacademy.org', 'desmos.com', 'geogebra.org',
  'cambridge.org', 'gov.my', 'edu.my', 'befrienders.org.my', 'unicef.org', 'example.com', 'save-my-spm.vercel.app',
  // News sites that Paper 2 questions name as their source.
  'bernama.com', 'astroawani.com', 'bharian.com.my', 'hmetro.com.my', 'sinarharian.com.my', 'utusan.com.my',
  'kosmo.com.my', 'thestar.com.my', 'nst.com.my', 'malaymail.com', 'sc.com.my',
]

// Help lines a student may be sharing with someone who needs them.
export const HELP_NUMBERS = ['0376272929', '0192615999', '1800182327', '1800180066']
