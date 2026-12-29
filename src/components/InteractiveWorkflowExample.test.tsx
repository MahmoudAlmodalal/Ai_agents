import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { resolve } from 'node:path';
import ts from 'typescript';
import { renderToString } from 'react-dom/server';
import { CODE_SNIPPET, InteractiveWorkflowExample } from './InteractiveWorkflowExample.tsx';

test('InteractiveWorkflowExample renders title, subtitle, and tabs', () => {
  const html = renderToString(React.createElement(InteractiveWorkflowExample));

  assert.ok(html.includes('جرّب رحلة مبسطة من فكرة إلى واجهة وكود'), 'Contains main title');
  assert.ok(html.includes('role="tablist"'), 'Contains tablist role');
  assert.ok(html.includes('ما بتحفظ تغييراتك بعد إعادة التحميل'), 'Explains the session-only example');
  assert.ok(html.includes('1. الفكرة ووثيقة الـ PRD'), 'Contains Step 1 tab');
  assert.ok(html.includes('2. شاشة التصميم (UI)'), 'Contains Step 2 tab');
  assert.ok(html.includes('3. مثال كود React'), 'Contains Step 3 tab');
});

test('InteractiveWorkflowExample renders Step 1 content with valid canonical links initially in SSR', () => {
  const html = renderToString(React.createElement(InteractiveWorkflowExample));

  assert.ok(html.includes('مخرج وثيقة المواصفات'), 'Step 1 PRD output is rendered initially');
  assert.ok(html.includes('/learn/discovery-grill-me'), 'Contains canonical link to topic 02');
  assert.ok(html.includes('/learn/prd-specification'), 'Contains canonical link to topic 03');
});

test('the exact copyable workflow hook passes a standalone TypeScript check', () => {
  const filename = resolve('src/components/workflow-hook-example.ts');
  const options: ts.CompilerOptions = {
    noEmit: true, strict: true, skipLibCheck: true, types: ['react'],
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  };
  const host = ts.createCompilerHost(options);
  const readSource = host.getSourceFile.bind(host);
  host.getSourceFile = (path, ...args) => path === filename
    ? ts.createSourceFile(filename, CODE_SNIPPET, ts.ScriptTarget.ES2022)
    : readSource(path, ...args);
  const program = ts.createProgram([filename], options, host);
  const messages = ts.getPreEmitDiagnostics(program).map(diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'));
  assert.deepEqual(messages, []);
});

test('scriptless workflow contains the three-stage predictions without claiming a live task change', () => {
  const html = renderToString(React.createElement(InteractiveWorkflowExample));
  assert.ok(html.includes('رحلة المثال بالقراءة'));
  assert.ok(html.includes('الحفظ متطلب للمنتج المقترح'));
  assert.ok(html.includes('العدد نفسه لا يثبت أن المهام نفسها مكتملة'));
  assert.ok(html.includes('سجّل التفاعل «لم يُنفّذ»'));
  assert.ok(!html.includes('data-workflow-last-change'));
});
