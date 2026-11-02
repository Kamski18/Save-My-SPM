// Deterministic Fisher–Yates. The same seed always gives the same order, so a
// question's options stay put while the reader is answering even when React
// re-renders. Callers choose the seed (question text, paper id) to make the
// order look arbitrary without letting it change between renders.
export function shuffleWithSeed(list, seed) {
  const result = [...list]
  const random = mulberry32(hash(String(seed)))
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    ;[result[index], result[swap]] = [result[swap], result[index]]
  }
  return result
}

// FNV-1a, to turn a long question string into a 32-bit seed.
function hash(value) {
  let result = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index)
    result = Math.imul(result, 16777619)
  }
  return result >>> 0
}

// mulberry32. The plain LCG used here before left a visible bias (one option
// landed on B for 13% of the Maths bank); this mixes well enough that the
// correct letter lands near 25% for each of A–D.
function mulberry32(seed) {
  let state = seed >>> 0
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}
