import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  architectureReviewPrompt,
  exampleProjectChecks,
  handoffPrompt,
  localCommitCommands,
  preparePrompt,
  reviewPrompt,
  verificationGitCommands,
} from './cheatsheetWorkflow';

test('browser and Markdown cheat sheets carry the same checked prompt and command text', () => {
  const markdown = readFileSync('docs/PRACTICAL_PROMPTS_CHEATSHEET.md', 'utf8');
  for (const prompt of [preparePrompt, reviewPrompt, handoffPrompt, architectureReviewPrompt]) {
    assert.ok(markdown.includes(`\`\`\`text\n${prompt}\n\`\`\``));
  }
  for (const commands of [verificationGitCommands, exampleProjectChecks, localCommitCommands]) {
    assert.ok(markdown.includes(`\`\`\`bash\n${commands}\n\`\`\``));
  }
});

test('verification does not publish or stage and optional Django review does not make changes', () => {
  assert.match(verificationGitCommands, /git diff --cached/);
  assert.doesNotMatch(verificationGitCommands, /git (add|commit|push)/);
  assert.match(localCommitCommands, /git add -- path\/to\/reviewed-output/);
  assert.doesNotMatch(localCommitCommands, /git (add \.|push)/);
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
