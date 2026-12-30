import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const fixtures = [
  { slug: 'github-docs-collaboration', anchor: 'github-local-remote-lab', filename: 'git_local_lab.sh' },
  { slug: 'ai-coding-agent', anchor: 'agent-staged-review-local-lab', filename: 'agent_staged_review_lab.sh' },
] as const;

for (const fixture of fixtures) {
  test(`Git training environment ignores inherited configuration and templates: ${fixture.slug}`, async ({ page }, testInfo) => {
    await page.goto('/learn/' + fixture.slug + '#' + fixture.anchor);
    const section = page.locator(`[aria-labelledby="${fixture.anchor}"]`);
    const source = (await section.locator('pre code').textContent())!;
    expect(source).toContain('env -i PATH="$PATH" HOME="$lab/home"');
    expect(source).toContain('GIT_ALLOW_PROTOCOL=file');
    expect(source).toContain('--template="$lab/empty"');
    expect(source).not.toMatch(/https?:\/\/|git push --force|rm -rf/);

    const root = testInfo.outputPath('only-synthetic-data');
    const temp = join(root, 'temp');
    const hooks = join(root, 'template', 'hooks');
    mkdirSync(temp, { recursive: true });
    mkdirSync(hooks, { recursive: true });
    // This intentionally rejecting fixture hook must not run or enter the training repo.
    const hook = join(hooks, 'pre-commit');
    writeFileSync(hook, '#!/bin/sh\nexit 91\n', { mode: 0o700 });
    const config = join(root, 'parent-config');
    writeFileSync(config, '[user]\n\tname = Synthetic Parent\n');
    const sentinel = join(root, 'untouched.txt');
    writeFileSync(sentinel, 'do not alter this synthetic file');
    const script = join(root, fixture.filename);
    writeFileSync(script, source, 'utf8');
    const run = spawnSync('bash', [script], {
      cwd: root, encoding: 'utf8', timeout: 20000,
      env: {
        NODE_ENV: "test", PATH: process.env.PATH!, HOME: root, TMPDIR: temp,
        GIT_DIR: join(root, 'not-a-repo'), GIT_WORK_TREE: root,
        GIT_OBJECT_DIRECTORY: join(root, 'not-an-object-dir'),
        GIT_CONFIG_GLOBAL: config, GIT_TEMPLATE_DIR: join(root, 'template'),
        GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.hooksPath', GIT_CONFIG_VALUE_0: hooks,
        GIT_ALLOW_PROTOCOL: 'none',
      },
    });
    expect(run.status, run.stderr).toBe(0);
    expect(readFileSync(sentinel, 'utf8')).toBe('do not alter this synthetic file');
    expect(readdirSync(root).sort()).toEqual([fixture.filename, 'parent-config', 'temp', 'template', 'untouched.txt'].sort());
    expect(readFileSync(config, 'utf8')).toBe('[user]\n\tname = Synthetic Parent\n');
    expect(readFileSync(hook, 'utf8')).toBe('#!/bin/sh\nexit 91\n');
    const lines = run.stdout.trim().split('\n');
    const training = lines.find(line => line.startsWith('Training folder: '))!.slice('Training folder: '.length);
    expect(training.startsWith(temp + '/')).toBe(true);
    expect(readdirSync(temp)).toHaveLength(1);
    expect(existsSync(join(training, 'work', '.git', 'hooks', 'pre-commit'))).toBe(false);
    expect(readFileSync(join(training, 'work', '.git', 'config'), 'utf8')).not.toContain('Synthetic Parent');
    if (fixture.slug === 'github-docs-collaboration') {
      const local = lines.filter(line => /^[0-9a-f]{40,64}$/.test(line));
      const remote = lines.flatMap(line => line.match(/^([0-9a-f]{40,64})\trefs\/heads\/docs\/srs-specification$/)?.[1] ?? []);
      expect(lines).toContain('No matching ref (exit 2)');
      expect(local).toHaveLength(3);
      expect(local[0]).toBe(local[1]);
      expect(local[2]).not.toBe(local[0]);
      expect(remote).toEqual([local[0], local[0]]);
      expect(lines).toContain('Read origin (fetch): '+local[0]+'\trefs/heads/docs/srs-specification');
      expect(lines).toContain('Verified push destination: '+local[2]+'\trefs/heads/docs/srs-specification');
      expect(lines).toContain('Local tracking ref: '+local[2]);
      expect(lines).toContain('Both remote paths and file contents checked');
      expect(lines.at(-1)).toBe('End of local exercise; no GitHub upload');
      expect(readFileSync(join(training, 'work', 'docs', 'SRS.md'), 'utf8')).toBe('Decision A\nDecision B\n');
    } else {
      expect(lines).toContain('MM card.txt');
      expect(lines).toContain('?? notes.txt');
      expect(lines).toContain('padding=16');
      expect(lines).toContain('focus=visible');
      expect(lines.at(-1)).toBe('Staged human change preserved; review unexpected unstaged changes');
      expect(readFileSync(join(training, 'work', 'card.txt'), 'utf8')).toBe('label=Request loan\npadding=8\nfocus=none\n');
    }
  });
}
