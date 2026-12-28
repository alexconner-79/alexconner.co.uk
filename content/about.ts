/**
 * The About page. The slider moves through these from short to long.
 * Each sentence is written out in full. The page works out which words carry over from one to the next, so edit them freely.
 * `size` is how big the sentence is: in pixels on a phone, and as a share of the screen's width from tablet up.
 * \u00a0 is a space that never breaks across two lines.
 */
export const stops = [
  { time: '10 seconds', photos: 10, size: { phone: 52, wide: 9.4 }, sentence: 'I design products, and I\u00a0build them in code.' },
  { time: '15 seconds', photos: 10, size: { phone: 46, wide: 8 }, sentence: 'I design products, mostly new ones, and I\u00a0build them in code.' },
  { time: '30 seconds', photos: 20, size: { phone: 36, wide: 5.9 }, sentence: 'I design products, mostly new ones in regulated areas like payments, banking and identity, and I\u00a0build them in code.' },
  { time: '45 seconds', photos: 20, size: { phone: 33, wide: 5.3 }, sentence: 'I design products, mostly new ones in regulated areas like payments, banking and identity, and I\u00a0build them in code, so working ideas get to real users sooner.' },
  { time: 'A minute', photos: 20, size: { phone: 31, wide: 4.7 }, sentence: 'I design products, mostly new ones in regulated areas like payments, banking and identity, and I\u00a0build them in code, so working ideas get to real users sooner. I’ve done this for over 20 years.' },
  { time: '5 minutes', photos: 30, size: { phone: 28, wide: 4.1 }, sentence: 'I design products, from the first user interview to production, mostly new ones in regulated areas like payments, banking and identity, and I\u00a0build them in code, so working ideas get to real users sooner. I’ve done this for over 20 years.' },
  { time: 'Half an hour', photos: 30, size: { phone: 26, wide: 3.6 }, sentence: 'I design products, from the first user interview to production, mostly new ones in complex, regulated areas like payments, banking, insurance and digital identity, and I\u00a0build them in code, so working ideas get to real users sooner. I’ve done this for over 20 years.' },
  { time: 'An hour', photos: 40, size: { phone: 24, wide: 3.2 }, sentence: 'I design products, from the first user interview to production, mostly new ones in complex, regulated areas like payments, banking, insurance and digital identity, and I\u00a0build them in code, using the live components rather than static handoff files, so working ideas get to real users sooner. I’ve done this for over 20 years.' },
  { time: 'All day', photos: 50, size: { phone: 22, wide: 2.75 }, sentence: 'I design products, from the first user interview to production, mostly new ones in complex, regulated areas like payments, banking, insurance and digital identity, and I\u00a0build them in code, using the live components rather than static handoff files, so working ideas get to real users sooner. I’ve done this for over 20 years, across fintech, enterprise SaaS and e-commerce.' },
];

/** Shown at the last stop only. */
export const skills = [
  { title: 'Research and framing', points: ['Interviews, focus groups and surveys', 'Synthesis that defines problems, scope and success measures', 'Insights turned into a clear product and design strategy'] },
  { title: 'Experience design', points: ['Flows, wireframes and prototypes that test assumptions early', 'Journey maps, personas and scenarios that guide decisions', 'Content and interaction patterns that scale across channels'] },
  { title: 'Visual design and systems', points: ['UI with strong typography, layout and hierarchy', 'Design systems with tokenised colour, type and spacing', 'Component libraries with guidance and accessibility notes'] },
  { title: 'Prototyping and delivery', points: ['High-fidelity prototypes in Figma and code', 'Production-ready specs for developer handover', 'Accessibility to WCAG 2.2 AA as a baseline'] },
  { title: 'Working with people', points: ['Close collaboration with product managers and engineers', 'Confident with stakeholders and senior leaders', 'Leading projects, mentoring designers and keeping teams aligned'] },
  { title: 'Tools', points: ['Pen & paper and Miro', 'Figma and Rive', 'Cursor, GitHub, ChatGPT and Claude'] },
];
