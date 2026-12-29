// Turns the reviewer's structured output into an audit log and a pass/fail gate.
// The gate is decided here, from the findings, not by a verdict from the model.
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';

const env = process.env;

let review = null;
try {
  const parsed = JSON.parse(env.REVIEW_RESULT || '');
  if (Array.isArray(parsed.findings)) review = parsed;
} catch {
  // Empty or invalid output means no review happened.
}

const findings = review?.findings ?? [];
const blockers = findings.filter((f) => f.severity === 'blocker').length;
const status = !review ? 'NOT REVIEWED' : blockers > 0 ? 'BLOCKED' : 'PASSED';

// Model text goes into a Markdown table: keep it on one line and inert.
const cell = (value) =>
  String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\|/g, '\\|')
    .replace(/</g, '&lt;')
    .replace(/@/g, '@\u200b');

const record = {
  pr: Number(env.PR_NUMBER),
  author: env.PR_AUTHOR,
  headSha: env.HEAD_SHA,
  reviewedAt: new Date().toISOString(),
  status,
  costUsd: env.REVIEW_COST || 'n/a',
  turns: env.REVIEW_TURNS || 'n/a',
  runUrl: env.RUN_URL,
  summary: review?.summary ?? null,
  findings,
};

const lines = [
  `## AI review: ${status}`,
  '',
  `PR #${record.pr} by ${cell(record.author)} at \`${String(record.headSha).slice(0, 7)}\``,
  `Cost (USD): ${cell(record.costUsd)} | Turns: ${cell(record.turns)} | [Run](${record.runUrl})`,
  '',
  review ? cell(review.summary) : 'The reviewer returned no result. Check the run, then review by hand.',
];

if (findings.length > 0) {
  lines.push('', '| Severity | Rule | Location | Finding |', '| --- | --- | --- | --- |');
  for (const f of findings) {
    lines.push(`| ${cell(f.severity)} | ${cell(f.rule)} | ${cell(f.file)}:${cell(f.line)} | ${cell(f.message)} |`);
  }
}

lines.push('', '_AI review is advisory. A human still approves the merge._', '');
const markdown = lines.join('\n');

mkdirSync('review-log', { recursive: true });
writeFileSync('review-log/review.md', markdown);
writeFileSync('review-log/review.json', JSON.stringify(record, null, 2));
if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, markdown);

console.log(`Status: ${status} (${findings.length} findings, ${blockers} blockers)`);
if (status !== 'PASSED') process.exitCode = 1;
