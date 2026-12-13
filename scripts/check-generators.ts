// Generates many questions per topic and checks they are well-formed.
import { TOPICS, makeQuestion } from '../src/content/index';
import katex from 'katex';

let bad = 0;
const N = Number(process.argv[2] || 1500);
for (const t of TOPICS) {
  const issues = new Set<string>();
  for (let seed = 1; seed <= N; seed++) {
    let q;
    try {
      q = makeQuestion(t.id, seed * 7919);
    } catch (e) {
      issues.add('throw: ' + (e as Error).message);
      continue;
    }
    const all = [q.text, ...q.steps].join(' | ');
    if (!isFinite(q.answer)) issues.add('answer not finite: ' + q.text);
    if (/NaN|undefined|Infinity|\[object/.test(all)) issues.add('bad text: ' + all.slice(0, 200));
    if (/\+ -\d|- -\d|\+ \+|(?<![\d.])1x\b|(?<![\d.])0x|(?<!_\{-?\d\})\^\{1\}(?! =)/.test(all)) issues.add('ugly: ' + all.slice(0, 160));
    if (new Set(q.choices.map((c) => c.toFixed(6))).size !== 4) issues.add('choices: ' + q.choices.join(','));
    // TeX must render
    const parts = all.split('$');
    if (parts.length % 2 === 0) issues.add('odd $: ' + all.slice(0, 120));
    parts.forEach((s, i) => {
      if (i % 2) {
        try { katex.renderToString(s, { throwOnError: true, strict: 'ignore' }); } catch (e) { issues.add('tex: ' + s.slice(0, 100) + ' :: ' + (e as Error).message.slice(0, 80)); }
      }
    });
    if (Math.abs(q.answer) > 1e7) issues.add('huge: ' + q.answer);
  }
  if (issues.size) {
    bad++;
    console.log(`\n### ${t.id} (${issues.size})`);
    [...issues].slice(0, 6).forEach((s) => console.log('  - ' + s));
  }
}
console.log(`\n${TOPICS.length} topics, ${bad} with issues`);
process.exit(bad ? 1 : 0);
