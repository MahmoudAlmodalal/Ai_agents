import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { getGlossaryTerm } from '@/src/data/glossaryTerms.ts';
import { TechTermTooltip, renderWithTechTerms } from './TechTermTooltip.tsx';

test('getGlossaryTerm correctly resolves terms case-insensitively', () => {
  const mvp = getGlossaryTerm('MVP');
  assert.ok(mvp);
  assert.strictEqual(mvp.term, 'MVP');
  assert.ok(mvp.description.includes('أبسط إصدار'));

  const prdLower = getGlossaryTerm('prd');
  assert.ok(prdLower);
  assert.strictEqual(prdLower.term, 'PRD');

  const specKit = getGlossaryTerm('Spec Kit');
  assert.ok(specKit);

  const unknown = getGlossaryTerm('NON_EXISTENT_XYZ');
  assert.strictEqual(unknown, undefined);
});

test('TechTermTooltip renders an exact glossary link before hydration', () => {
  const html = renderToStaticMarkup(
    <TechTermTooltip term="MVP">MVP</TechTermTooltip>
  );
  assert.match(html, /<a href="\/glossary#mvp"/);
  assert.ok(html.includes('MVP'));
  assert.doesNotMatch(html, /aria-haspopup|aria-expanded|role="button"/);
});

test('renderWithTechTerms emits separate native links for different acronyms', () => {
  const text = 'بناء MVP وتحديد نطاق المشروع مع وثيقة PRD';
  const element = renderWithTechTerms(text);
  const html = renderToStaticMarkup(<div>{element}</div>);

  assert.ok(html.includes('MVP'));
  assert.ok(html.includes('PRD'));
  assert.match(html, /<a href="\/glossary#mvp"/);
  assert.match(html, /<a href="\/glossary#prd"/);
});

test('renderWithTechTerms returns original text if no term is present', () => {
  const plainText = 'هندسة البرمجيات بالذكاء الاصطناعي';
  const element = renderWithTechTerms(plainText);
  assert.strictEqual(element, plainText);
});
