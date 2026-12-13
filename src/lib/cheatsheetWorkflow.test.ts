import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  architectureReviewPrompt,
  exampleProjectChecks,
  handoffPrompt,
  checkStagedCommands,
  localCommitCommand,
  stageOutputCommand,
  preparePrompt,
  reviewPrompt,
  verificationGitCommands,
} from './cheatsheetWorkflow';

test('browser and Markdown cheat sheets carry the same checked prompt and command text', () => {
  const markdown = readFileSync('docs/PRACTICAL_PROMPTS_CHEATSHEET.md', 'utf8');
  for (const prompt of [preparePrompt, reviewPrompt, handoffPrompt, architectureReviewPrompt]) {
    assert.ok(markdown.includes(`\`\`\`text\n${prompt}\n\`\`\``));
  }
  for (const commands of [verificationGitCommands, exampleProjectChecks, stageOutputCommand, checkStagedCommands, localCommitCommand]) {
    assert.ok(markdown.includes(`\`\`\`bash\n${commands}\n\`\`\``));
  }
});

test('verification does not publish or stage and optional Django review does not make changes', () => {
  assert.match(verificationGitCommands, /git diff --cached/);
  assert.doesNotMatch(verificationGitCommands, /git (add|commit|push)/);
  assert.equal(stageOutputCommand, 'git add -- path/to/reviewed-output');
  assert.deepEqual(checkStagedCommands.split('\n'), ['git diff --cached --name-only', 'git diff --cached --check', 'git diff --cached']);
  assert.match(verificationGitCommands, /git diff --cached --check/);
  assert.match(localCommitCommand, /^git commit -m "[^"]+"$/);
  assert.doesNotMatch([stageOutputCommand, checkStagedCommands, localCommitCommand].join('\n'), /git (add \.|push)/);
  assert.match(architectureReviewPrompt, /Django فقط.*\[ARCHITECTURE_DOC\]/);
  assert.match(architectureReviewPrompt, /ابدأ بالقراءة فقط/);
  assert.match(architectureReviewPrompt, /انتظر الموافقة/);
});

test('the existing optional Django library link serves the scoped review, not instructions to edit', async () => {
  const { getPromptLibraryRecord } = await import('./promptLibrary');
  const record = getPromptLibraryRecord('cheatsheet-d-emergency-architecture-reset');
  assert.equal(record?.body, architectureReviewPrompt);
  assert.equal(record?.operation, 'تحليل فقط');
  assert.equal(getPromptLibraryRecord('cheatsheet-c-handoff')?.body, handoffPrompt);
});
