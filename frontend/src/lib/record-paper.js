import { recordSet } from './account'
import { recordOnDevice } from './device-attempts'

// Keeps one finished paper: in the student's account when signed in, else in
// this browser. True once it is kept, so the paper's draft can remember it and
// opening the results again saves nothing twice.
export async function recordPaper(set, questions, answers, signedIn) {
  if (signedIn) {
    const saved = await recordSet(set, questions, answers).then((result) => result.saved, () => false)
    if (saved) return true
  }
  recordOnDevice(set, questions, answers)
  return true
}
