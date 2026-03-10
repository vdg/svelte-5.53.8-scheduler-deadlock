/**
 * Module store with a getter that lazily writes $state on first read.
 * This is the trigger for the 5.53.8 scheduling deadlock.
 */

let info = $state({ active: false, docid: '' })
let panelWidth = $state(null)

const DEFAULT_WIDTH = 420

export default {
  get active () { return info.active },
  get docid () { return info.docid },
  open (docid) {
    info = { active: true, docid }
  },
  close () {
    info = { active: false, docid: '' }
  },

  // BUG: this getter writes $state on first read (lazy init).
  // When a template binding reads it during flush, the scheduler deadlocks.
  get panelWidth () {
    if (panelWidth === null) panelWidth = DEFAULT_WIDTH  // <-- writes $state!
    return panelWidth
  },
  set panelWidth (w) {
    panelWidth = w
  }
}
