// SURPRISE TEST: Duggu Sir's cosmetic Super Style (same 30% damage as every super).
// Same cinematic skeleton as the BPT mega-combo, re-skinned: a SURPRISE TEST! slam at the start and a giant red F stamp on impact.
import DugguPahadaSuper from "./staff-duggu_sir.js";

class DugguTestSuper extends DugguPahadaSuper {
  constructor(host) {
    super(host);
    this.testWord = this.word("SURPRISE TEST!", "#ffffff", 1.05, "#1f5a3f");
    this.fStamp = this.word("F", "#ffffff", 1.9, "#c81e1e");
  }
  show(e) {
    super.show(e);
    const d = this.d, f = this.f, tg = d.target, c = d.caster, tx = this.struck ? this.fromX : tg.x;
    this.cue(.5) && (d.audio.sfx("stamp_slam", .8), d.speech("caster", "Surprise test! Pen nikalo, kitaab band!"));
    this.slamWord(this.testWord, .5, 3.0, c.x - f * 1.0, 3.4, 1.4, .05 * f);
    this.landed && this.cue(5.4) && (d.audio.sfx("stamp_slam", 1), d.audio.sfx("crate_crash", .7));
    this.slamWord(this.fStamp, this.landed ? 5.4 : 99, 7.9, tx, 2.4, 2.0, -.12 * f);
  }
}
export { DugguTestSuper };
export default DugguTestSuper;
