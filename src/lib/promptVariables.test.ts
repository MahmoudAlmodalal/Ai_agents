import test from 'node:test';
import assert from 'node:assert/strict';
import { getPromptLibraryRecord, PROMPT_LIBRARY } from './promptLibrary';
import {
  createPromptVariablesStore,
  DEFAULT_PROJECT_PROFILE,
  getPromptVariableSchema,
  hasDedicatedVariableSchema,
  PILOT_PROMPT_SCHEMAS,
} from './promptVariables';

function createMockStorage(initialData: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initialData));
  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
    dump() {
      return Object.fromEntries(store.entries());
    },
  };
}

test('pilot prompts 01, 16, and 31 have dedicated schemas with correct variables', () => {
  assert.equal(hasDedicatedVariableSchema('prompt-01-grill-me-product-discovery'), true);
  assert.equal(hasDedicatedVariableSchema('prompt-16-project-specific-stitch-master-prompt-generator'), true);
  assert.equal(hasDedicatedVariableSchema('prompt-31-frontend-phased-implementation-plan'), true);
  assert.equal(hasDedicatedVariableSchema('prompt-02-generate-prd-after-grill-me'), false);

  const schema01 = getPromptVariableSchema('prompt-01-grill-me-product-discovery');
  assert.ok(schema01.variables.some((v) => v.key === 'projectName' && v.isGlobal));
  assert.ok(schema01.variables.some((v) => v.key === 'focusTopic' && !v.isGlobal));

  const schema16 = getPromptVariableSchema('prompt-16-project-specific-stitch-master-prompt-generator');
  assert.ok(schema16.variables.some((v) => v.key === 'representativeScreen' && !v.isGlobal));

  const schema31 = getPromptVariableSchema('prompt-31-frontend-phased-implementation-plan');
  assert.ok(schema31.variables.some((v) => v.key === 'firstTask' && !v.isGlobal));
});

test('generic fallback schema works for unlisted prompts', () => {
  const generic = getPromptVariableSchema('prompt-99-unknown', 'برومبت مجهول');
  assert.equal(generic.slug, 'prompt-99-unknown');
  assert.ok(generic.variables.length >= 3);
  const interpolated = generic.interpolate('نص أصلي تجريبي', {
    projectName: 'مشروع الاختبار',
    projectSummary: 'حل مشكلة معينة',
    mvpScope: 'نطاق مصغر',
  });
  assert.ok(interpolated.includes('مشروع الاختبار'));
  assert.ok(interpolated.includes('نص أصلي تجريبي'));
});

test('Prompt 01 schema correctly interpolates project context into prompt text', () => {
  const schema = PILOT_PROMPT_SCHEMAS['prompt-01-grill-me-product-discovery'];
  const base = `Act as a Senior Product Manager and Business Analyst.\nI want to discover the requirements for my web application.\nInterview me in Arabic...`;

  const result = schema.interpolate(base, {
    projectName: 'تطبيق المسافر الذكي',
    projectSummary: 'تنظيم الرحلات الجوية والميزانية',
    targetAudience: 'المسافرون الدائمون',
    mvpScope: 'إضافة رحلة وحساب تكاليف التذاكر',
    focusTopic: 'حساب تحويل العملات أوفلاين',
  });

  assert.ok(result.includes('تطبيق المسافر الذكي'));
  assert.ok(result.includes('تنظيم الرحلات الجوية والميزانية'));
  assert.ok(result.includes('المسافرون الدائمون'));
  assert.ok(result.includes('حساب تحويل العملات أوفلاين'));
  assert.ok(result.includes('Interview me in Arabic'));
});

test('Prompt 16 schema correctly interpolates Stitch design inputs', () => {
  const schema = PILOT_PROMPT_SCHEMAS['prompt-16-project-specific-stitch-master-prompt-generator'];
  const base = `Act as a Google Stitch Prompt Engineer.\nRead PRD, UX_BLUEPRINT.md, SCREEN_INVENTORY.md and approved branding.\nGenerate a READY-TO-PASTE master prompt...`;

  const result = schema.interpolate(base, {
    projectName: 'متجر الحرف اليدوية',
    targetAudience: 'عشاق التحف والمقتنيات',
    representativeScreen: 'صفحة تفاصيل القطعة الفنية مع زر الشراء',
    visualDirection: 'طابع فني كلاسيكي بألوان ترابية وخطوط عربية دافئة',
    primaryActions: 'استعراض الصور، تكبير التفاصيل، وإضافة للسلة',
  });

  assert.ok(result.includes('متجر الحرف اليدوية'));
  assert.ok(result.includes('صفحة تفاصيل القطعة الفنية مع زر الشراء'));
  assert.ok(result.includes('طابع فني كلاسيكي'));
  assert.ok(result.includes('Generate a READY-TO-PASTE master prompt'));
});

test('Prompt 31 schema correctly interpolates Frontend implementation plan', () => {
  const schema = PILOT_PROMPT_SCHEMAS['prompt-31-frontend-phased-implementation-plan'];
  const base = `أنت Principal Frontend Architect وقائد تنفيذ Next.js. تعمل داخل مستودع موجود، وهدفك تحويل متطلبات المنتج والتصميم المعتمد إلى واجهة مستخدم قابلة للتنفيذ على مراحل صغيرة يمكن مراجعتها وقياسها.\n### المرحلة الأولى...`;

  const result = schema.interpolate(base, {
    projectName: 'بوابة العيادة الطبية',
    mvpScope: 'حجز موعد وعرض التخصصات الطبية',
    firstTask: 'بناء مكون البطاقة الطبية ومحدد المواعيد مع Mock data',
    techStack: 'Next.js 15, Tailwind CSS, Lucide icons',
    verificationCommand: 'npm run lint && npm test',
  });

  assert.ok(result.includes('بوابة العيادة الطبية'));
  assert.ok(result.includes('بناء مكون البطاقة الطبية'));
  assert.ok(result.includes('npm run lint && npm test'));
  assert.ok(result.includes('المرحلة الأولى'));
});

test('store syncs global project variables across prompts while isolating prompt-specific overrides', () => {
  const mock = createMockStorage();
  const store = createPromptVariablesStore(() => mock);

  // 1. Initial state has default values
  const profile0 = store.getProfile();
  assert.equal(profile0.projectName, DEFAULT_PROJECT_PROFILE.projectName);

  // 2. Change global variable from Prompt 01
  store.setVariable('prompt-01-grill-me-product-discovery', 'Grill Me', 'projectName', 'مشروع العيادة الطبية');

  // Verify profile updated
  const profile1 = store.getProfile();
  assert.equal(profile1.projectName, 'مشروع العيادة الطبية');

  // Verify it reflects when reading Prompt 16
  const vars16 = store.getEffectiveVariables('prompt-16-project-specific-stitch-master-prompt-generator', 'Stitch');
  assert.equal(vars16.values.projectName, 'مشروع العيادة الطبية');

  // 3. Set a prompt-specific variable on Prompt 16
  store.setVariable(
    'prompt-16-project-specific-stitch-master-prompt-generator',
    'Stitch',
    'representativeScreen',
    'شاشة المواعيد المحجوزة',
  );

  const vars16Updated = store.getEffectiveVariables('prompt-16-project-specific-stitch-master-prompt-generator', 'Stitch');
  assert.equal(vars16Updated.values.representativeScreen, 'شاشة المواعيد المحجوزة');

  // Verify Prompt 01 is unaffected by Prompt 16 local variable
  const vars01 = store.getEffectiveVariables('prompt-01-grill-me-product-discovery', 'Grill Me');
  assert.equal(vars01.values.representativeScreen, undefined);

  // 4. Reset prompt overrides restores local default while keeping global profile intact
  store.resetPromptOverrides('prompt-16-project-specific-stitch-master-prompt-generator');
  const vars16Reset = store.getEffectiveVariables('prompt-16-project-specific-stitch-master-prompt-generator', 'Stitch');
  assert.notEqual(vars16Reset.values.representativeScreen, 'شاشة المواعيد المحجوزة');
  assert.equal(vars16Reset.values.projectName, 'مشروع العيادة الطبية');
});

test('store safely handles malformed storage without throwing', () => {
  const mock = createMockStorage({
    'ai-agents-learner-profile-v1': '{{{invalid json',
    'ai-agents-prompt-vars-v1': 'null',
  });
  const store = createPromptVariablesStore(() => mock);

  const profile = store.getProfile();
  assert.equal(profile.projectName, DEFAULT_PROJECT_PROFILE.projectName);

  const vars = store.getEffectiveVariables('prompt-01-grill-me-product-discovery', 'Grill Me');
  assert.ok(vars.values.projectName);
});


test('failed variable writes and resets are reported without overwriting previous or unreadable storage', () => {
  const storage = createMockStorage({
    'ai-agents-learner-profile-v1': '{broken',
    'ai-agents-prompt-vars-v1': '{"prompt-16-project-specific-stitch-master-prompt-generator":{"representativeScreen":"old"}}',
  });
  const store = createPromptVariablesStore(() => ({
    ...storage,
    setItem() { throw new Error('storage blocked'); },
  }));
  const slug = 'prompt-16-project-specific-stitch-master-prompt-generator';
  assert.equal(store.setVariable(slug, 'Stitch', 'projectName', 'new'), false);
  assert.equal(store.setVariable(slug, 'Stitch', 'representativeScreen', 'new'), false);
  assert.equal(store.resetPromptOverrides(slug), false);
  assert.equal(storage.getItem('ai-agents-learner-profile-v1'), '{broken');
  assert.equal(store.getEffectiveVariables(slug, 'Stitch').values.representativeScreen, 'old');
});

test('intentional blank shared values survive other edits and rereading without replacing them with defaults', () => {
  const storage = createMockStorage({
    'ai-agents-learner-profile-v1': JSON.stringify({ projectName: '', projectSummary: 'old summary', targetAudience: 42, unrelated: 'keep me' }),
    'ai-agents-prompt-vars-v1': JSON.stringify({ 'prompt-16-project-specific-stitch-master-prompt-generator': { representativeScreen: 'untouched screen' } }),
  });
  let store = createPromptVariablesStore(() => storage);
  const slug = 'prompt-01-grill-me-product-discovery';
  const stitch = 'prompt-16-project-specific-stitch-master-prompt-generator';
  assert.equal(store.getProfile().projectName, '');
  assert.equal(store.getProfile().targetAudience, DEFAULT_PROJECT_PROFILE.targetAudience);
  assert.equal(store.getProfile().mvpScope, DEFAULT_PROJECT_PROFILE.mvpScope);
  for (const field of ['projectSummary', 'targetAudience', 'mvpScope', 'focusTopic']) {
    assert.equal(store.setVariable(slug, 'Grill Me', field, ''), true);
  }
  assert.deepEqual(store.getEffectiveVariables(slug, 'Grill Me').values, {
    projectName: '', projectSummary: '', targetAudience: '', mvpScope: '', focusTopic: '',
  });
  assert.equal(store.setVariable(slug, 'Grill Me', 'projectSummary', 'new summary'), true);
  store = createPromptVariablesStore(() => storage);
  assert.deepEqual(store.getEffectiveVariables(slug, 'Grill Me').values, {
    projectName: '', projectSummary: 'new summary', targetAudience: '', mvpScope: '', focusTopic: '',
  });
  assert.equal(store.getEffectiveVariables(stitch, 'Stitch').values.projectName, '');
  assert.equal(store.getEffectiveVariables(stitch, 'Stitch').values.targetAudience, '');
  assert.equal(store.getEffectiveVariables(stitch, 'Stitch').values.representativeScreen, 'untouched screen');
  const profile = JSON.parse(storage.getItem('ai-agents-learner-profile-v1')!);
  assert.equal(profile.unrelated, 'keep me');
  assert.equal(profile.projectName, '');
  const built = store.buildPrompt(slug, 'Grill Me', 'Act as a Senior Product Manager and Business Analyst.\nI want to discover the requirements for my web application.');
  assert.ok(built.includes(DEFAULT_PROJECT_PROFILE.projectName), 'preview still uses the documented example');
  assert.ok(built.includes('new summary'));
});

test('non-string prompt overrides cannot break a preview reread and are not rewritten', () => {
  const slug = 'prompt-16-project-specific-stitch-master-prompt-generator';
  const raw = JSON.stringify({ [slug]: { representativeScreen: 12, visualDirection: '', primaryActions: { invalid: true } } });
  const storage = createMockStorage({ 'ai-agents-prompt-vars-v1': raw });
  const store = createPromptVariablesStore(() => storage);
  const { schema, values } = store.getEffectiveVariables(slug, 'Stitch');
  assert.equal(values.representativeScreen, schema.variables.find(v => v.key === 'representativeScreen')!.defaultValue);
  assert.equal(values.visualDirection, '');
  assert.equal(values.primaryActions, schema.variables.find(v => v.key === 'primaryActions')!.defaultValue);
  assert.doesNotThrow(() => store.buildPrompt(slug, 'Stitch', 'Act as a Google Stitch Prompt Engineer.\nRead PRD, UX_BLUEPRINT.md, SCREEN_INVENTORY.md and approved branding.'));
  assert.equal(storage.getItem('ai-agents-prompt-vars-v1'), raw);
});

test('all dedicated and generic prompt schemas preserve literal replacement tokens in every authored field', () => {
  for (const slug of [...Object.keys(PILOT_PROMPT_SCHEMAS), 'prompt-02-generate-prd-after-grill-me']) {
    const prompt = getPromptLibraryRecord(slug);
    assert.ok(prompt, slug);
    const schema = getPromptVariableSchema(slug);
    const marker = (key: string) => '__VALUE_' + key + '_END__';
    const literal = (key: string) => 'تجربة ' + key + " $$ $& $` $' $1 $<name> [PROJECT_NAME]";
    const baselineValues = Object.fromEntries(schema.variables.map(({key}) => [key, marker(key)]));
    const literalValues = Object.fromEntries(schema.variables.map(({key}) => [key, literal(key)]));
    let expected = schema.interpolate(prompt.body, baselineValues);
    for (const {key} of schema.variables) {
      assert.ok(expected.includes(marker(key)), slug + ': missing authored field ' + key);
      // split/join is a literal replacement oracle, not String.replace's substitution rules.
      expected = expected.split(marker(key)).join(literal(key));
    }
    assert.equal(schema.interpolate(prompt.body, literalValues), expected, slug);
  }
});

test('missing or intentionally blank variables use the exact example displayed by the schema', () => {
  for (const prompt of PROMPT_LIBRARY) {
    const schema = getPromptVariableSchema(prompt.slug);
    const examples = Object.fromEntries(schema.variables.map(v => [v.key, v.defaultValue]));
    const allBlank = Object.fromEntries(schema.variables.map(v => [v.key, '']));
    const allSpaces = Object.fromEntries(schema.variables.map(v => [v.key, '   ']));
    const expected = schema.interpolate(prompt.body, examples);
    assert.equal(schema.interpolate(prompt.body, {}), expected, prompt.slug + ' missing');
    assert.equal(schema.interpolate(prompt.body, allBlank), expected, prompt.slug + ' blank');
    assert.equal(schema.interpolate(prompt.body, allSpaces), expected, prompt.slug + ' whitespace');
    for (const variable of schema.variables) {
      const otherValues = Object.fromEntries(schema.variables.map(v => [v.key, '__USER_' + v.key + '__']));
      const explicit = { ...otherValues, [variable.key]: variable.defaultValue };
      const blank = { ...otherValues, [variable.key]: '' };
      assert.equal(schema.interpolate(prompt.body, blank), schema.interpolate(prompt.body, explicit),
        prompt.slug + ':' + variable.key);
    }
  }
});

test('prompt variable reads distinguish missing, blocked and invalid namespaces without writes', () => {
  const slug = 'prompt-16-project-specific-stitch-master-prompt-generator';
  const profile = 'ai-agents-learner-profile-v1';
  const overrides = 'ai-agents-prompt-vars-v1';
  const storage = createMockStorage();
  let blocked = '';
  let writes = 0;
  const store = createPromptVariablesStore(() => ({
    ...storage,
    getItem(key) { if (key === blocked) throw new Error('blocked'); return storage.getItem(key); },
    setItem(key, value) { writes++; storage.setItem(key, value); },
  }));
  assert.deepEqual(store.getEffectiveVariables(slug, 'Stitch').readStatus, { shared: 'missing', local: 'missing' });
  storage.setItem(profile, JSON.stringify({ projectName: '', targetAudience: 'known audience' }));
  storage.setItem(overrides, JSON.stringify({ [slug]: { representativeScreen: 'known screen' } }));
  assert.deepEqual(store.getEffectiveVariables(slug, 'Stitch').readStatus, { shared: 'available', local: 'available' });
  blocked = profile;
  const first = store.getEffectiveVariables(slug, 'Stitch');
  assert.deepEqual(first.readStatus, { shared: 'read-error', local: 'available' });
  assert.equal(first.values.projectName, DEFAULT_PROJECT_PROFILE.projectName);
  assert.equal(first.values.representativeScreen, 'known screen');
  blocked = overrides;
  const second = store.getEffectiveVariables(slug, 'Stitch');
  assert.deepEqual(second.readStatus, { shared: 'available', local: 'read-error' });
  assert.equal(second.values.projectName, '');
  assert.equal(second.values.targetAudience, 'known audience');
  assert.equal(store.getEffectiveVariables('prompt-02-generate-prd-after-grill-me', 'PRD').readStatus.local, 'not-applicable');
  blocked = '';
  storage.setItem(profile, JSON.stringify({ projectName: '', targetAudience: 42 }));
  storage.setItem(overrides, JSON.stringify({ [slug]: { representativeScreen: null, visualDirection: 'valid style' } }));
  const third = store.getEffectiveVariables(slug, 'Stitch');
  assert.deepEqual(third.readStatus, { shared: 'invalid', local: 'invalid' });
  assert.equal(third.values.projectName, '');
  assert.equal(third.values.targetAudience, DEFAULT_PROJECT_PROFILE.targetAudience);
  assert.equal(third.values.visualDirection, 'valid style');
  storage.setItem(profile, '');
  storage.setItem(overrides, 'null');
  assert.deepEqual(store.getEffectiveVariables(slug, 'Stitch').readStatus, { shared: 'invalid', local: 'invalid' });
  assert.equal(writes, 0);
  assert.equal(storage.getItem(profile), '');
  assert.equal(storage.getItem(overrides), 'null');
});
