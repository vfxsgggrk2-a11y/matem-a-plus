import { TOPICS, makeQuestion } from '../src/content/index';
import { fmtPlain } from '../src/lib/math';
const seed = Number(process.argv[2] || 42);
for (const t of TOPICS) {
  const q = makeQuestion(t.id, seed);
  console.log(`[${t.id}] ${q.text}\n   => ${fmtPlain(q.answer)}${q.unit ?? ''} | ${q.choices.map(fmtPlain).join(', ')}`);
}
