// Humour pass v2 for Duggu Sir: affectionate roast only (maths-teacher gags; nothing about looks, religion, caste or family).
import fs from 'node:fs';
const p = new URL('../staff/duggu_sir.json', import.meta.url);
const j = JSON.parse(fs.readFileSync(p, 'utf8'));
Object.assign(j, {
  _status: 'v2 - humour pass (BPT mega-combo, entry, voice, style)',
  moveNames: {
    special1: 'RD SHARMA SMASH!', special2: 'SURPRISE TEST!', finisher: 'HOMEWORK DOUBLE-DOSE COMBO!',
    sweep: 'MINUS MARKS SWEEP!', uppercut: 'CARRY-OVER UPPERCUT!', grab: 'COPY CHECK GRAB!', roundhouse: 'HYPOTENUSE ROUNDHOUSE!',
  },
  superName: 'BPT MEGA-COMBO',
  superDesc: 'A giant blackboard drops in and he draws triangle ABC, then DE parallel to BC. "BPT PROOF KARO!" The opponent cannot, so failed test papers rain down with red 0/100 marks, a giant RD Sharma slams on top and the verdict is: PROOF? ZERO! 30% damage.',
  introLine: 'Chup! Sab chup! BPT proof karo!',
  winLine: 'Proof nahi aaya na? Kal copy leke aana!',
  dance: { label: 'RIGHT-ANGLE TWIST!', colors: [3050327, 16777215, 16765503] },
  nick: 'Sir ji',
  superLines: {
    hype: 'BPT PROOF KARO! Nahi aata? Khade ho jao!',
    spin: 'Bro got failed with a giant RD Sharma. Ghar pe copy leke aana 💀',
    ticker: 'Surprise test announced mid-fight; students report sudden stomach aches',
  },
  excuses: [
    '"Question out of syllabus tha." - Sir ji camp',
    '"Calculator ki battery khatam ho gayi." - Sir ji camp',
    '"Answer key mein hi galti thi." - Sir ji camp',
    '"Maine toh grace marks diye the." - Sir ji camp',
    '"Pehle BPT prove karo, phir haar maanunga." - Sir ji camp',
  ],
  headlines: { big: 'BPT PROVED: DUGGU SIR WINS BIG!', close: 'DUGGU SIR WINS BY GRACE MARKS!' },
  taunts: [
    'BPT aata hai? Nahi? Bahar jao!',
    'Dhyan kidhar hai? Board pe dekho!',
    'Copy kholo. Galat. Phir se!',
    'RD Sharma ghar pe chhod ke aaye ho?',
    'Doubt hai toh abhi pooch le!',
  ],
  victimLines: { grab: 'Arre, haath chhodo! Copy check karni hai!', tariff: 'Yeh tax kaunse chapter mein aata hai?!', bulldozer: 'Yeh toh syllabus ke bahar hai!' },
  style: { id: 'duggu_test', name: 'SURPRISE TEST', desc: 'The classroom takes over: desks crash in, test papers flutter down and a red pen stamps a giant F, then a ruler slap seals it.' },
});
fs.writeFileSync(p, JSON.stringify(j, null, 2));
console.log('humour v2 applied');
