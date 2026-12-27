/* eslint-disable no-restricted-globals */
// Versioned offline bundles for Ai_agents. A bundle is never visible until its
// HTML, quiz payload, and complete same-origin asset graph have been verified.
const TOPIC_INDEX_CACHE = 'ai-agents-topic-index-v2';
const SHELL_INDEX_CACHE = 'ai-agents-shell-index-v2';
const LEGACY_TOPICS_CACHE = 'ai-agents-topics-v1';
const TOPIC_BUNDLE_PREFIX = 'ai-agents-topic-v2-';
const TOPIC_STAGE_PREFIX = 'ai-agents-topic-stage-v2-';
const SHELL_BUNDLE_PREFIX = 'ai-agents-shell-bundle-v2-';
const SHELL_STAGE_PREFIX = 'ai-agents-shell-stage-v2-';
const META_PATH = '/__ai_agents_offline_v2__/';
const REQUIRED_DIAGRAM_PERSPECTIVES = ['architecture', 'flow', 'sequence'];
const SHELL_POINTER_URL = new URL(META_PATH + 'shell-active', self.location.origin).href;
const cancelledBundleIds = new Set();
const inFlightBundleIds = new Set();
const inFlightTopicOperations = new Map();

function absoluteUrl(path) {
  return new URL(path, self.location.origin).href;
}

function topicIndexUrl(slug) {
  return absoluteUrl(META_PATH + 'topics/' + encodeURIComponent(slug));
}

function jsonResponse(value) {
  return new Response(JSON.stringify(value), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

async function readJson(cache, request) {
  const response = await cache.match(request);
  if (!response) return null;
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function isLoopbackHost() {
  const host = self.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

function quotaError() {
  try {
    return new DOMException('The quota has been exceeded (offline transaction test)', 'QuotaExceededError');
  } catch {
    const error = new Error('The quota has been exceeded (offline transaction test)');
    error.name = 'QuotaExceededError';
    return error;
  }
}

function injectAt(data, point) {
  return isLoopbackHost() && data && data.testFailureAt === point;
}

function contentVersionFromHtml(html) {
  const match = html.match(/data-offline-content-version\s*=\s*["']([^"']+)["']/i);
  return match ? match[1] : null;
}

function isRecord(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonNegativeInteger(value) {
  return Number.isInteger(value) && value >= 0;
}

function hasUsableOfflineQuiz(value) {
  if (!isRecord(value) || !isNonEmptyString(value.id) || !isNonEmptyString(value.title) ||
      !isNonNegativeInteger(value.version) || !Array.isArray(value.questions) || value.questions.length === 0 ||
      !isRecord(value.scoringPolicy)) return false;

  const policy = value.scoringPolicy;
  if (!isNonEmptyString(policy.id) || !isNonNegativeInteger(policy.version) ||
      policy.correctAnswerPoints !== 1 || policy.incorrectAnswerPoints !== 0 || policy.unansweredAnswerPoints !== 0 ||
      policy.retryPolicy !== 'unlimited' || policy.feedbackTiming !== 'after-submit' ||
      policy.retainedAttempts !== 'all' || !isNonEmptyString(policy.summary) || !isRecord(policy.approval) ||
      (policy.approval.state !== 'proposed' && policy.approval.state !== 'approved')) return false;

  const questionIds = new Set();
  for (const question of value.questions) {
    if (!isRecord(question) || !isNonEmptyString(question.id) || !isNonNegativeInteger(question.version) ||
        !isNonEmptyString(question.objectiveId) || !isNonEmptyString(question.prompt) ||
        !Array.isArray(question.options) || question.options.length < 2 ||
        !isNonEmptyString(question.correctOptionId) || !isNonEmptyString(question.explanation) ||
        questionIds.has(question.id)) return false;

    const optionIds = new Set();
    for (const option of question.options) {
      if (!isRecord(option) || !isNonEmptyString(option.id) || !isNonEmptyString(option.text) || optionIds.has(option.id)) {
        return false;
      }
      optionIds.add(option.id);
    }
    if (!optionIds.has(question.correctOptionId)) return false;
    questionIds.add(question.id);
  }
  return true;
}

function hasCoherentSavedQuiz(payload) {
  const learning = payload && payload.learningContent;
  const metadataQuiz = payload && payload.metadata && payload.metadata.quiz;
  if (!learning) return metadataQuiz == null;

  const quiz = learning.quiz;
  const approvalState = quiz && quiz.scoringPolicy && quiz.scoringPolicy.approval && quiz.scoringPolicy.approval.state;
  return hasUsableOfflineQuiz(quiz) && !!metadataQuiz &&
    Number.isInteger(metadataQuiz.questionCount) &&
    (approvalState === 'proposed' || approvalState === 'approved') &&
    metadataQuiz.id === quiz.id &&
    metadataQuiz.version === quiz.version &&
    metadataQuiz.title === quiz.title &&
    metadataQuiz.questionCount === quiz.questions.length &&
    metadataQuiz.approvalState === approvalState;
}

function assertCoherentSource(html, data) {
  const learning = data.payload && data.payload.learningContent;
  if (!hasCoherentSavedQuiz(data.payload)) {
    throw new Error('The saved quiz payload and Topic metadata do not match. Reload before saving.');
  }
  if (learning) {
    const pageVersion = contentVersionFromHtml(html);
    if (learning.topicSlug !== data.slug || String(learning.contentVersion) !== String(data.contentVersion) ||
        pageVersion !== String(data.contentVersion)) {
      throw new Error('The loaded lesson and fetched page use different content versions. Reload before saving.');
    }
  }

}

function assertLoadedAssetsPresent(data, assets) {
  const expected = new Set((data.loadedAssets || []).map((value) => {
    try {
      const url = new URL(value, self.location.origin);
      return url.pathname + url.search;
    } catch {
      return value;
    }
  }));
  // Every app asset loaded by the open page must still belong to the complete
  // graph of the freshly fetched HTML. This detects a deployment during save.
  const currentPageAssets = Array.from(assets).map((url) => {
    const parsed = new URL(url);
    return parsed.pathname + parsed.search;
  });
  const missing = Array.from(expected).filter((path) => !currentPageAssets.includes(path));
  if (missing.length) {
    throw new Error('The app was updated after this lesson was opened. Reload before saving offline.');
  }
}

function isAssetPath(pathname) {
  // Compiled strings can contain archive links and incomplete hrefs.
  // Their falling under /_next/static/ after resolution does not make
  // them dependencies. Recognize concrete asset types, not a directory.
  return /\.(?:js|mjs|css|svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|wasm|json)$/i.test(pathname);
}

function addAssetCandidate(candidate, baseUrl, into) {
  if (!candidate || /^(?:data:|blob:|#|javascript:)/i.test(candidate)) return;
  try {
    const url = new URL(candidate, baseUrl);
    if (url.origin === self.location.origin && isAssetPath(url.pathname) &&
        !/(?:\/\.\.\.|%24|%7b|\$\{)/i.test(url.pathname)) into.add(url.href);
  } catch {
    // Ignore malformed or unsupported references in generated HTML/CSS/JS.
  }
}

function assetsFromHtml(html, pageUrl, insideScript = false) {
  const urls = new Set();
  const pattern = /(src|href)\s*=\s*["']([^"']+)["']/gi;
  let match;
  while ((match = pattern.exec(html))) {
    const [, attribute, candidate] = match;
    // A relative JSON hyperlink in compiled archive markup points inside
    // the extracted ZIP, not relative to the script in /_next/static/chunks.
    if (insideScript && attribute.toLowerCase() === 'href' &&
        !/^(?:\/|[a-z][\w+.-]*:)/i.test(candidate) && /^[^?#]+\.json(?:[?#]|$)/i.test(candidate)) continue;
    addAssetCandidate(candidate, pageUrl, urls);
  }
  return urls;
}

function assetsFromCss(css, stylesheetUrl) {
  const urls = new Set();
  const urlPattern = /url\(\s*["']?([^"')]+)["']?\s*\)/gi;
  let match;
  while ((match = urlPattern.exec(css))) addAssetCandidate(match[1].trim(), stylesheetUrl, urls);
  const importPattern = /@import\s+(?:url\()?\s*["']?([^"')\s;]+)["']?\s*\)?/gi;
  while ((match = importPattern.exec(css))) addAssetCandidate(match[1].trim(), stylesheetUrl, urls);
  return urls;
}

function assetsFromJavaScript(js, scriptUrl) {
  const urls = assetsFromHtml(js, scriptUrl, true);
  // Next's webpack runtime stores lazy chunks as paths relative to /_next/.
  const pattern = /(\/_next\/|_next\/|static\/)(?:static\/)?(?:chunks|css|media)\/[A-Za-z0-9_./@-]+\.(?:js|mjs|css|svg|png|webp|woff2?|ttf|otf)(?:\?[A-Za-z0-9_%=&-]+)?(?![A-Za-z0-9_./@%-])/gi;
  let match;
  while ((match = pattern.exec(js))) {
    let candidate = match[0];
    if (candidate.includes('/...')) continue;
    if (candidate.startsWith('static/')) candidate = '/_next/' + candidate;
    else if (candidate.startsWith('_next/')) candidate = '/' + candidate;
    addAssetCandidate(candidate, scriptUrl, urls);
  }
  // Next's Webpack runtime can hide lazy chunk filenames behind a numeric
  // chunk-id -> filename-hash map. Capture that map without evaluating app
  // code so a fresh offline page can still load components that weren't
  // exercised before the learner disconnected.
  const runtimeStart = js.match(/\.u\s*=\s*[A-Za-z_$][\w$]*\s*=>/);
  if (runtimeStart && runtimeStart.index !== undefined) {
    const expressionStart = runtimeStart.index + runtimeStart[0].length;
    const remaining = js.slice(expressionStart);
    const runtimeEnd = /\.miniCssF\s*=/.exec(remaining);
    const runtime = runtimeEnd ? remaining.slice(0, runtimeEnd.index) : '';
    const maps = [];
    const objectPattern = /\(\{([^{}]+)\}\)/g;
    let objectMatch;
    while ((objectMatch = objectPattern.exec(runtime))) {
      const entries = new Map();
      const pairPattern = /(?:"(\d+)"|(\d+))\s*:\s*["']([A-Za-z0-9_-]+)["']/g;
      let pair;
      while ((pair = pairPattern.exec(objectMatch[1]))) entries.set(pair[1] || pair[2], pair[3]);
      if (entries.size > 1) maps.push(entries);
    }
    const hashMap = maps.find((entries) => Array.from(entries.values()).some((value) => /^[a-f0-9]{16}$/i.test(value)));
    const fileStemMap = maps.find((entries) => entries !== hashMap &&
      Array.from(entries.values()).some((value) => /^[a-f0-9]{8}$/i.test(value)));
    const extensionMatch = runtime.match(/\+\s*["']\.(js|mjs)["']/i);
    const extension = extensionMatch ? extensionMatch[1] : 'js';
    if (hashMap && extensionMatch) {
      for (const [chunkId, hash] of hashMap) {
        if (!/^[a-f0-9]{16}$/i.test(hash)) continue;
        const stem = fileStemMap && fileStemMap.get(chunkId) || chunkId;
        addAssetCandidate('/_next/static/chunks/' + stem + '.' + hash + '.' + extension, scriptUrl, urls);
      }
    }
  }
  return urls;
}

function isImmutableShellAsset(url) {
  const parsed = new URL(url);
  return parsed.origin === self.location.origin && !parsed.search && !parsed.hash &&
    /^\/_next\/static\/(?:chunks|css|media)\//.test(parsed.pathname) &&
    /[\/.-][a-f0-9]{8,64}(?:-s)?\.(?:js|mjs|css|woff2?)$/i.test(parsed.pathname);
}

async function readReusableShellAsset(shellSource, url) {
  if (!shellSource?.assets.has(url) || !isImmutableShellAsset(url)) return null;
  try {
    const response = await shellSource.cache.match(url);
    if (!response?.ok || response.redirected || !/(?:^|,)\s*immutable\s*(?:,|$)/i.test(response.headers.get('cache-control') || '')) return null;
    const path = new URL(url).pathname.toLowerCase();
    const type = (response.headers.get('content-type') || '').toLowerCase();
    if (/\.m?js$/.test(path) && !/(javascript|ecmascript)/.test(type)) return null;
    if (path.endsWith('.css') && !type.startsWith('text/css')) return null;
    if (/\.woff2?$/.test(path) && !/^(font\/|application\/(?:font|x-font))/.test(type)) return null;
    return response;
  } catch {
    return null;
  }
}

async function fetchRequiredAsset(cache, url, data, firstStoredAsset, shellSource) {
  if (data.bundleId && cancelledBundleIds.has(data.bundleId)) throw new Error('Offline save was cancelled');
  const response = await readReusableShellAsset(shellSource, url) ||
    await fetch(url, { cache: 'reload', credentials: 'same-origin' });
  if (data.bundleId && cancelledBundleIds.has(data.bundleId)) throw new Error('Offline save was cancelled');
  if (!response.ok) throw new Error('Failed to fetch dependent asset: ' + url + ' (' + response.status + ')');
  await cache.put(url, response.clone());
  if (firstStoredAsset && injectAt(data, 'prepare-quota')) throw quotaError();

  const type = response.headers.get('content-type') || '';
  const pathname = new URL(url).pathname;
  if (type.includes('text/css') || pathname.endsWith('.css')) {
    return assetsFromCss(await response.clone().text(), url);
  }
  if (type.includes('javascript') || /\.(?:mjs|js)$/i.test(pathname)) {
    return assetsFromJavaScript(await response.clone().text(), url);
  }
  return new Set();
}

async function cacheDependencyGraph(cache, initialUrls, data, shellSource) {
  const queue = Array.from(initialUrls);
  const visited = new Set();
  while (queue.length) {
    const url = queue.shift();
    if (visited.has(url)) continue;
    visited.add(url);
    const dependencies = await fetchRequiredAsset(cache, url, data, visited.size === 1, shellSource);
    for (const dependency of dependencies) {
      if (!visited.has(dependency)) queue.push(dependency);
    }
  }
  return Array.from(visited);
}

async function verifyBundleCache(cacheName, slug, bundleId) {
  let cache;
  try {
    cache = await caches.open(cacheName);
  } catch {
    return null;
  }
  const manifestUrl = absoluteUrl(META_PATH + 'bundle/' + encodeURIComponent(bundleId) + '/manifest.json');
  const manifest = await readJson(cache, manifestUrl);
  if (!manifest || manifest.complete !== true || manifest.slug !== slug || manifest.bundleId !== bundleId) return null;
  if (!manifest.htmlPath || !manifest.payloadPath || !Array.isArray(manifest.assets)) return null;
  const htmlResponse = await cache.match(absoluteUrl(manifest.htmlPath));
  if (!htmlResponse) return null;
  const html = await htmlResponse.clone().text();
  const payload = await readJson(cache, absoluteUrl(manifest.payloadPath));
  if (!payload || !payload.metadata || payload.metadata.slug !== slug || !payload.topic || payload.topic.slug !== slug ||
      payload.bundleId !== bundleId || payload.metadata.bundleId !== bundleId ||
      String(payload.contentVersion) !== String(payload.metadata.contentVersion)) return null;
  if (Number(payload.metadata.diagramCount) > 0) {
    const snapshots = payload.diagramSnapshots;
    if (!snapshots || REQUIRED_DIAGRAM_PERSPECTIVES.some((perspective) =>
      typeof snapshots[perspective] !== 'string' || !snapshots[perspective].toLowerCase().includes('<svg')
    )) return null;
  }
  if (payload.learningContent &&
      (payload.learningContent.topicSlug !== slug ||
       String(payload.learningContent.contentVersion) !== String(payload.contentVersion) ||
       !payload.learningContent.quiz || !Array.isArray(payload.learningContent.quiz.questions) ||
       contentVersionFromHtml(html) !== String(payload.contentVersion))) return null;
  if (!hasCoherentSavedQuiz(payload)) return null;
  for (const url of manifest.assets) {
    if (!(await cache.match(url))) return null;
  }
  return { cache, manifest, payload };
}

async function readTopicPointer(slug) {
  try {
    const index = await caches.open(TOPIC_INDEX_CACHE);
    const url = topicIndexUrl(slug);
    const pointer = await readJson(index, url);
    if (!pointer || pointer.slug !== slug || !pointer.bundleId || !pointer.cacheName) return null;
    let exists = false;
    try {
      exists = await caches.has(pointer.cacheName);
    } catch {
      // Inconclusive or transient storage error: retain pointer
      return null;
    }
    if (!exists) {
      await index.delete(url);
      return null;
    }
    const verified = await verifyBundleCache(pointer.cacheName, slug, pointer.bundleId);
    if (!verified) {
      await index.delete(url);
      return null;
    }
    return { pointer, ...verified };
  } catch {
    return null;
  }
}

async function verifyTopic(slug, expectedBundleId) {
  const active = await readTopicPointer(slug);
  if (!active || (expectedBundleId && active.pointer.bundleId !== expectedBundleId)) return null;
  return active;
}

async function listTopicUnits() {
  const index = await caches.open(TOPIC_INDEX_CACHE);
  const keys = await index.keys();
  const items = [];
  for (const key of keys) {
    const pointer = await readJson(index, key);
    if (!pointer || !pointer.slug) continue;
    const active = await verifyTopic(pointer.slug, pointer.bundleId);
    if (!active) {
      await index.delete(key);
      continue;
    }
    const learning = active.payload.learningContent;
    items.push({
      ...active.payload.metadata,
      bundleId: active.pointer.bundleId,
      quiz: learning && learning.quiz ? {
        id: learning.quiz.id,
        version: learning.quiz.version,
        title: learning.quiz.title,
        questionCount: learning.quiz.questions.length,
        approvalState: learning.quiz.scoringPolicy.approval.state,
      } : null,
      onlineOnlyVideoCount: learning ? (learning.candidateVideos || []).length : 0,
    });
  }
  return items.sort((a, b) => b.savedAt - a.savedAt);
}

function unavailableResponse(pathname, kind) {
  // Only prewritten text and fixed routes are interpolated into this offline document.
  const copy = kind === 'lesson'
    ? {
        heading: 'هذا الموضوع غير محفوظ للمطالعة بدون إنترنت',
        description: 'لما يرجع الاتصال، افتح الدرس واحفظ نسخة منه لتقرأه بدون شبكة. أو افتح درسًا محفوظًا من القائمة أدناه.',
      }
    : kind === 'saved'
      ? {
          heading: 'تعذّر فتح صفحة المحفوظات بدون إنترنت',
          description: 'تعذّر تحميل القائمة الآن، وهذا لا يعني أن الدروس المحفوظة اختفت.',
          recovery: 'إذا عندك عنوان درس سبق وحفظته بدون نت، جرّب تفتح عنوان الدرس مباشرةً من نفس ملف المتصفح، مثلًا من إشارة مرجعية فيه. إذا ما فتح أو ما عندك عنوانه، أعد الاتصال وافتح المحفوظات مرة ثانية بدون ما تمسح بيانات المتصفح.',
        }
      : {
          heading: 'هذه الصفحة غير متاحة بدون إنترنت',
          description: 'أعد الاتصال بالإنترنت وحاول فتح الصفحة من جديد. إذا كنت حافظ دروس على هذا الجهاز، جرّب تفتح قائمة المحفوظات.',
        };

  const savedLink = kind === 'saved' ? '' : '<a href="/saved">استعراض المواضيع المحفوظة محلياً</a>';
  // The native link still opens the page without scripts.
  const retryLink = '<a id="offline-retry" href="">أعد فتح الصفحة بعد رجوع الاتصال</a>';
  const homeLink = pathname === '/' ? '' : '<a href="/">العودة للرئيسية</a>';
  const html = `<!doctype html><html lang="ar" dir="rtl">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${copy.heading} | Ai_agents</title>
<style>
  :root { color-scheme: dark; background: #090d16; color: #f8fafc; font-family: system-ui, sans-serif; }
  body { max-inline-size: 42rem; margin: auto; padding: clamp(1rem, 5vw, 2.5rem); }
  main { padding: clamp(1rem, 5vw, 2rem); border: 1px solid #334155; border-radius: 1rem; background: #111827; }
  p { line-height: 1.8; color: #cbd5e1; }
  h1 { font-size: clamp(1.4rem, 5vw, 2rem); line-height: 1.45; margin-block: .5rem; }
  nav { display: flex; flex-wrap: wrap; gap: .65rem; margin-block-start: 1.25rem; }
  a { display: inline-flex; align-items: center; min-block-size: 44px; color: #bfdbfe; padding-inline: .75rem; border: 1px solid #64748b; border-radius: .6rem; text-underline-offset: .2em; }
  a:focus-visible { outline: 2px solid #93c5fd; outline-offset: 3px; }
</style>
<main>
  <p>بدون اتصال بالإنترنت</p>
  <h1>${copy.heading}</h1>
  <p>${copy.description}</p>
  ${copy.recovery ? `<p>${copy.recovery}</p>` : ''}
  <nav aria-label="خيارات القراءة بدون إنترنت">${savedLink}${retryLink}${homeLink}</nav>
  <noscript><p>إذا كنت فاتح رابط لقسم محدّد، استخدم زر تحديث المتصفح بعد رجوع الاتصال عشان تضلّ على نفس العنوان.</p></noscript>
</main>
<script>
  const retry = document.getElementById('offline-retry');
  retry.href = window.location.href;
  retry.addEventListener('click', (event) => {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const destination = new URL(window.location.href);
    if (!destination.hash) {
      window.location.reload();
      return;
    }
    // A same-document fragment jump would keep this fallback visible. Set a
    // temporary address without fetching it, then replace it with the real URL
    // so the browser loads the document and handles its fragment natively.
    const temporary = new URL(destination);
    temporary.searchParams.append('__offline_retry', '1');
    window.history.replaceState(window.history.state, '', temporary);
    window.location.replace(destination);
  });
</script></html>`;
  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Ai-Agents-Offline': 'unavailable' },
  });
}

async function readShellPointer() {
  const index = await caches.open(SHELL_INDEX_CACHE);
  const pointer = await readJson(index, SHELL_POINTER_URL);
  if (!pointer || !pointer.bundleId || !pointer.cacheName) return null;
  const cache = await caches.open(pointer.cacheName);
  const manifest = await readJson(cache, absoluteUrl(META_PATH + 'shell/' + pointer.bundleId + '/manifest.json'));
  if (!manifest || manifest.complete !== true || !Array.isArray(manifest.assets)) return null;
  for (const url of manifest.assets) {
    if (!(await cache.match(url))) return null;
  }
  return { pointer, cache, manifest };
}

async function matchActiveAsset(request) {
  // Fast path: inspect the active shell bundle first if registered
  try {
    const index = await caches.open(SHELL_INDEX_CACHE);
    const pointer = await readJson(index, SHELL_POINTER_URL);
    if (pointer && pointer.cacheName) {
      const shellCache = await caches.open(pointer.cacheName);
      const shellResponse = await shellCache.match(request);
      if (shellResponse) return shellResponse;
    }
  } catch {
    // Fall back to scanning all candidate caches
  }

  // This path handles one immutable static URL after its network request has
  // failed. Verify the full bundle once at navigation/readiness time; doing
  // that asset-graph scan for every script request turns an offline page load
  // into an O(assets²) operation.
  const names = (await caches.keys()).filter((name) =>
    name.startsWith(TOPIC_BUNDLE_PREFIX) || name.startsWith(SHELL_BUNDLE_PREFIX) || name === LEGACY_TOPICS_CACHE
  );
  for (const name of names) {
    const response = await (await caches.open(name)).match(request);
    if (response) return response;
  }
  return null;
}

async function verifyLegacyTopicPage(cache, html, pageUrl) {
  const queue = Array.from(assetsFromHtml(html, pageUrl));
  const visited = new Set();
  while (queue.length) {
    const url = queue.shift();
    if (visited.has(url)) continue;
    visited.add(url);
    const response = await cache.match(url);
    if (!response) return false;
    const type = response.headers.get('content-type') || '';
    const pathname = new URL(url).pathname;
    let dependencies = new Set();
    if (type.includes('text/css') || pathname.endsWith('.css')) {
      dependencies = assetsFromCss(await response.clone().text(), url);
    } else if (type.includes('javascript') || /\.(?:mjs|js)$/i.test(pathname)) {
      dependencies = assetsFromJavaScript(await response.clone().text(), url);
    }
    for (const dependency of dependencies) {
      if (!visited.has(dependency)) queue.push(dependency);
    }
  }
  return true;
}

async function readCompleteLegacyTopic(slug) {
  const legacy = await caches.open(LEGACY_TOPICS_CACHE);
  const pageUrl = absoluteUrl('/learn/' + slug);
  const response = await legacy.match(pageUrl) || await legacy.match(absoluteUrl('/learn/' + slug + '/'));
  if (!response) return null;
  const html = await response.clone().text();
  return await verifyLegacyTopicPage(legacy, html, pageUrl) ? response : null;
}

async function cacheShellRoutes() {
  const bundleId = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  const stageName = SHELL_STAGE_PREFIX + bundleId;
  const finalName = SHELL_BUNDLE_PREFIX + bundleId;
  let previousShellPointer = null;

  try {
    const stage = await caches.open(stageName);
    const assets = new Set();
    const routes = {};

    const savedUrl = absoluteUrl('/saved');
    const savedResponse = await fetch(savedUrl, { cache: 'reload', credentials: 'same-origin' });
    if (!savedResponse.ok) throw new Error('Unable to cache the offline saved-content entry point (' + savedResponse.status + ')');
    const savedHtml = await savedResponse.clone().text();
    for (const url of await cacheDependencyGraph(stage, assetsFromHtml(savedHtml, savedUrl), { bundleId })) assets.add(url);
    routes['/saved'] = savedHtml;

    // Home is useful offline too, but /saved is the required entry point.
    try {
      const homeUrl = absoluteUrl('/');
      const homeResponse = await fetch(homeUrl, { cache: 'reload', credentials: 'same-origin' });
      if (homeResponse.ok) {
        const homeHtml = await homeResponse.clone().text();
        for (const url of await cacheDependencyGraph(stage, assetsFromHtml(homeHtml, homeUrl), { bundleId })) assets.add(url);
        routes['/'] = homeHtml;
      }
    } catch {
      // Keep the saved-content entry point if home cannot be cached.
    }

    for (const [path, html] of Object.entries(routes)) {
      await stage.put(absoluteUrl(path), new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    }
    const shellManifest = { complete: true, bundleId, routes: Object.keys(routes), assets: Array.from(assets) };
    await stage.put(absoluteUrl(META_PATH + 'shell/' + bundleId + '/manifest.json'), jsonResponse(shellManifest));
    const finalCache = await caches.open(finalName);
    for (const request of await stage.keys()) {
      const response = await stage.match(request);
      if (!response) throw new Error('A staged offline shell asset disappeared');
      await finalCache.put(request, response);
    }
    const checked = await readJson(finalCache, absoluteUrl(META_PATH + 'shell/' + bundleId + '/manifest.json'));
    if (!checked || checked.complete !== true || !(await finalCache.match(absoluteUrl('/saved')))) {
      throw new Error('The saved-content offline entry point is incomplete');
    }
    for (const url of checked.assets) {
      if (!(await finalCache.match(url))) throw new Error('A saved-page dependency is missing: ' + url);
    }
    const index = await caches.open(SHELL_INDEX_CACHE);
    previousShellPointer = await readJson(index, SHELL_POINTER_URL);
    await index.put(SHELL_POINTER_URL, jsonResponse({ bundleId, cacheName: finalName }));
    await caches.delete(stageName);
  } catch (error) {
    await caches.delete(stageName);
    try {
      const index = await caches.open(SHELL_INDEX_CACHE);
      const currentPointer = await readJson(index, SHELL_POINTER_URL);
      if (currentPointer && currentPointer.bundleId === bundleId) {
        if (previousShellPointer) await index.put(SHELL_POINTER_URL, jsonResponse(previousShellPointer));
        else await index.delete(SHELL_POINTER_URL);
      }
    } catch {
      // Retain prior shell pointer if possible
    }
    await caches.delete(finalName);
    throw error;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      await cacheShellRoutes();
      await self.skipWaiting();
    } catch (error) {
      console.error('[offline] service worker install failed:', error);
      throw error;
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim();
    // Complete prior versions remain for rollback and retained quiz attempts.
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(TOPIC_STAGE_PREFIX) || key.startsWith(SHELL_STAGE_PREFIX))
      .map((key) => caches.delete(key)));
    try {
      const shell = await readShellPointer();
      if (!shell) {
        await cacheShellRoutes();
      }
    } catch {
      // Shell recovery on activation is best-effort
    }
  })());
});

// The two standalone examples have no dependency on a learner's project.
// Fetch only these files with credentials omitted. Cache a fresh response
// without request-specific headers, then re-read every byte before switching.
const PRACTICE_INDEX = 'ai-agents-practice-index-v1';
const PRACTICE_PREFIX = 'ai-agents-practice-files-';
const PRACTICE_POINTER = absoluteUrl(META_PATH + 'practice');
const PRACTICE_VERSION = 1;
const PRACTICE_FILES = {
  '/examples/homework.html': '63b227bc7b26309b5e6e294baf53d2d6c32d5ceeedc3be0041ac66ac0ce35520',
  '/examples/first-screen/index.html': 'c6ceee4a122c1bc52aae35a1511ec7a1e943768bb32d0a70c5d8eec8ada60df2',
  '/examples/first-screen/editor.js': '6f3e46cfb888df2b27ef6425d3cc9e1568dcbdfc62e31eaca98d4e5201f69a84',
  '/examples/first-screen/preview.js': '64f4229b71e3dbf9f768790a246954204e33083777b34c0f14b5156e87541a54',
  '/examples/practice.css': 'd4858aee1e6f6d4a53703f4ebaff46292dfe69d0c12a9303b0dc6baefc770726',
};

let practiceQueue = Promise.resolve();

async function practiceDigest(buffer) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function verifiedPractice(pointer) {
  if (!pointer || !Number.isSafeInteger(pointer.version) || pointer.version < 1 ||
      typeof pointer.cacheName !== 'string' || !pointer.cacheName.startsWith(PRACTICE_PREFIX) ||
      !isRecord(pointer.files) || !(await caches.has(pointer.cacheName))) return null;
  const cache = await caches.open(pointer.cacheName);
  for (const path of Object.keys(PRACTICE_FILES)) {
    const file = await cache.match(absoluteUrl(path));
    if (!file || !file.ok || await practiceDigest(await file.arrayBuffer()) !== pointer.files[path]) return null;
  }
  return cache;
}

async function practiceOperation(data) {
  const index = await caches.open(PRACTICE_INDEX);
  const pointers = await readJson(index, PRACTICE_POINTER) || {};
  const current = await verifiedPractice(pointers.active);
  const fallback = await verifiedPractice(pointers.previous);
  if (data.action === 'remove') {
    await index.delete(PRACTICE_POINTER);
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PRACTICE_PREFIX)).map(name => caches.delete(name)));
    return { present: false };
  }
  const shell = await readShellPointer();
  if (!shell || !(await shell.cache.match(absoluteUrl('/saved')))) throw Error('Saved entry point unavailable');
  if (data.action === 'status') return {
    present: Boolean(pointers.active),
    version: current ? pointers.active.version : null,
    rollback: Boolean(fallback),
  };
  if (data.action === 'rollback') {
    if (!fallback) throw Error('No complete fallback');
    await index.put(PRACTICE_POINTER, jsonResponse({ active: pointers.previous, previous: current ? pointers.active : null }));
    return { present: true, version: pointers.previous.version, rollback: Boolean(current) };
  }
  if (data.action !== 'save' || data.version !== PRACTICE_VERSION) throw Error('Refresh the catalog');
  const active = { cacheName: PRACTICE_PREFIX + crypto.randomUUID(), version: PRACTICE_VERSION, files: PRACTICE_FILES };
  const previous = current ? pointers.active : fallback ? pointers.previous : null;
  try {
    const stage = await caches.open(active.cacheName);
    for (const [path, digest] of Object.entries(PRACTICE_FILES)) {
      const url = absoluteUrl(path);
      const response = await fetch(url, { cache: 'no-store', credentials: 'omit', redirect: 'error' });
      if (!response.ok) throw Error('Missing practice resource');
      const bytes = await response.arrayBuffer();
      if (await practiceDigest(bytes) !== digest) throw Error('Practice file mismatch');
      const mime = path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : 'text/html';
      await stage.put(url, new Response(bytes, { headers: { 'Content-Type': mime + '; charset=utf-8' } }));
    }
    if (!(await verifiedPractice(active))) throw Error('Incomplete practice bundle');
    if (injectAt(data, 'commit-quota')) throw quotaError();
    // Only the pointer is mutable. A failed install cannot expose staged files.
    await index.put(PRACTICE_POINTER, jsonResponse({ active, previous }));
  } catch (error) {
    await caches.delete(active.cacheName);
    throw error;
  }
  for (const old of [pointers.active, pointers.previous]) {
    if (typeof old?.cacheName === 'string' && old.cacheName.startsWith(PRACTICE_PREFIX) && old.cacheName !== previous?.cacheName) {
      await caches.delete(old.cacheName).catch(() => {});
    }
  }
  return { present: true, version: active.version, rollback: Boolean(previous) };
}

async function servePractice(request) {
  try {
    const index = await caches.open(PRACTICE_INDEX);
    const pointers = await readJson(index, PRACTICE_POINTER);
    const cache = await verifiedPractice(pointers?.active);
    const stored = await cache?.match(request);
    if (stored) return stored;
  } catch { /* Browsing online is independent of offline support. */ }
  return fetch(request);
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (!url.search && Object.hasOwn(PRACTICE_FILES, url.pathname)) {
    event.respondWith(servePractice(request));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        const pathname = url.pathname.replace(/\/$/, '') || '/';
        if (pathname.startsWith('/learn/')) {
          const slug = decodeURIComponent(pathname.slice('/learn/'.length));
          const active = await readTopicPointer(slug);
          if (active) {
            const html = await active.cache.match(absoluteUrl('/learn/' + slug));
            if (html) return html;
          }
          const oldPage = await readCompleteLegacyTopic(slug);
          if (oldPage) return oldPage;
          const isTopic = /^[a-z0-9_-]+$/i.test(slug) &&
            !['production', 'diagram-lab', 'stitch-to-frontend'].includes(slug);
          return unavailableResponse(pathname, isTopic ? 'lesson' : 'page');
        }
        const shell = await readShellPointer();
        if (shell) {
          const response = await shell.cache.match(absoluteUrl(pathname));
          if (response) return response;
        }
        return unavailableResponse(pathname, pathname === '/saved' ? 'saved' : 'page');
      }
    })());
    return;
  }

  const staticRequest = url.pathname.startsWith('/_next/static/') ||
    ['script', 'style', 'font', 'image', 'manifest'].includes(request.destination) ||
    isAssetPath(url.pathname);
  if (staticRequest) {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        return (await matchActiveAsset(request)) ||
          new Response('Asset not available offline', { status: 503 });
      }
    })());
  }
});

async function cacheTopicUnit(data) {
  const slug = data.slug;
  const bundleId = data.bundleId;
  if (!slug || !bundleId || !data.payload || !data.payload.topic || !data.payload.metadata ||
      data.payload.metadata.slug !== slug) throw new Error('Topic bundle data is incomplete');

  let activeShell = null;
  try {
    activeShell = await readShellPointer();
    if (!activeShell) {
      await cacheShellRoutes();
      activeShell = await readShellPointer();
    }
  } catch {
    // Shell caching and optional immutable reuse are best effort during topic save.
  }
  const shellSource = activeShell ? { cache: activeShell.cache, assets: new Set(activeShell.manifest.assets) } : null;

  const stageName = TOPIC_STAGE_PREFIX + bundleId;
  const finalName = TOPIC_BUNDLE_PREFIX + slug + '-' + bundleId;
  let previousPointer = null;
  inFlightBundleIds.add(bundleId);

  try {
    const stage = await caches.open(stageName);
    const topicUrl = absoluteUrl('/learn/' + slug);
    const htmlResponse = await fetch(topicUrl, { cache: 'reload', credentials: 'same-origin' });
    if (!htmlResponse.ok) throw new Error('Failed to fetch topic HTML (' + htmlResponse.status + ')');
    let htmlText = await htmlResponse.clone().text();
    if (isLoopbackHost() && data.testSourceVersion && /data-offline-content-version\s*=\s*["'][^"']+["']/i.test(htmlText)) {
      htmlText = htmlText.replace(
        /data-offline-content-version\s*=\s*["'][^"']+["']/i,
        'data-offline-content-version="' + String(data.testSourceVersion).replace(/["'<>]/g, '') + '"'
      );
    }
    const entryAssets = assetsFromHtml(htmlText, topicUrl);
    assertCoherentSource(htmlText, data);
    const assets = await cacheDependencyGraph(stage, entryAssets, data, shellSource);
    assertLoadedAssetsPresent(data, assets);
    await stage.put(topicUrl, htmlResponse.clone());

    const payloadPath = META_PATH + 'bundle/' + encodeURIComponent(bundleId) + '/payload.json';
    const manifestPath = META_PATH + 'bundle/' + encodeURIComponent(bundleId) + '/manifest.json';
    await stage.put(absoluteUrl(payloadPath), jsonResponse(data.payload));
    const manifest = {
      complete: true,
      slug,
      bundleId,
      htmlPath: '/learn/' + slug,
      payloadPath,
      assets,
      savedAt: data.payload.savedAt || Date.now(),
      metadata: data.payload.metadata,
    };
    await stage.put(absoluteUrl(manifestPath), jsonResponse(manifest));

    const finalCache = await caches.open(finalName);
    let copied = 0;
    for (const request of await stage.keys()) {
      if (cancelledBundleIds.has(bundleId)) throw new Error('Offline save was cancelled');
      const response = await stage.match(request);
      if (!response) throw new Error('A staged topic asset disappeared');
      await finalCache.put(request, response);
      copied += 1;
      if (copied === 1 && injectAt(data, 'commit-quota')) throw quotaError();
    }

    if (!(await verifyBundleCache(finalName, slug, bundleId))) {
      throw new Error('The saved lesson, quiz, or a required rendering asset is incomplete');
    }
    if (cancelledBundleIds.has(bundleId)) throw new Error('Offline save was cancelled');

    const index = await caches.open(TOPIC_INDEX_CACHE);
    const pointerUrl = topicIndexUrl(slug);
    previousPointer = await readJson(index, pointerUrl);
    const pointer = {
      slug,
      bundleId,
      cacheName: finalName,
      savedAt: manifest.savedAt,
      metadata: manifest.metadata,
    };
    if (injectAt(data, 'activate-quota')) throw quotaError();
    if (isLoopbackHost() && Number(data.testCommitDelayMs) > 0) {
      await new Promise((resolve) => setTimeout(resolve, Number(data.testCommitDelayMs)));
    }
    await index.put(pointerUrl, jsonResponse(pointer));
    if (injectAt(data, 'activate-committed-then-quota')) throw quotaError();

    const active = await readTopicPointer(slug);
    if (!active || active.pointer.bundleId !== bundleId) throw new Error('The complete topic bundle could not be activated');
    return { success: true, slug, bundleId, metadata: manifest.metadata };
  } catch (error) {
    const active = await readTopicPointer(slug);
    if (active && active.pointer.bundleId === bundleId) {
      // Cache.put can commit even if its acknowledgment is lost; a verified
      // active pointer means the complete operation succeeded.
      return { success: true, slug, bundleId, metadata: active.payload.metadata };
    }
    await caches.delete(stageName);
    const index = await caches.open(TOPIC_INDEX_CACHE);
    const url = topicIndexUrl(slug);
    const pointer = await readJson(index, url);
    if (pointer && pointer.bundleId === bundleId) {
      if (previousPointer) await index.put(url, jsonResponse(previousPointer));
      else await index.delete(url);
    }
    await caches.delete(finalName);
    throw error;
  } finally {
    inFlightBundleIds.delete(bundleId);
    cancelledBundleIds.delete(bundleId);
    try {
      await caches.delete(stageName);
    } catch {
      // An abandoned staging cache is never referenced by an active pointer.
    }
  }
}

async function handleMessage(event) {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  const port = event.ports && event.ports[0];
  const reply = (value) => {
    if (port) {
      port.postMessage({ ...value, requestId: data.requestId });
      port.close();
    }
    if (event.source && event.source.postMessage) {
      try { event.source.postMessage({ ...value, requestId: data.requestId }); } catch { /* source may have closed */ }
    }
  };

  if (data.type === 'PRACTICE_BUNDLE') {
    const operation = practiceQueue.then(() => practiceOperation(data));
    practiceQueue = operation.catch(() => {});
    try {
      reply({ success: true, ...await operation });
    } catch (error) {
      reply({ success: false, error: error.message, errorName: error.name });
    }
    return;
  }

  if (data.type === 'CACHE_TOPIC_UNIT') {
    try {
      const operation = cacheTopicUnit(data);
      if (data.bundleId) inFlightTopicOperations.set(data.bundleId, operation);
      let value;
      try {
        value = await operation;
      } finally {
        if (inFlightTopicOperations.get(data.bundleId) === operation) inFlightTopicOperations.delete(data.bundleId);
      }
      if (isLoopbackHost() && Number(data.testResponseDelayMs) > 0) {
        await new Promise((resolve) => setTimeout(resolve, Number(data.testResponseDelayMs)));
      }
      reply({ type: 'CACHE_TOPIC_UNIT_RESULT', ...value });
    } catch (error) {
      reply({
        type: 'CACHE_TOPIC_UNIT_RESULT',
        slug: data.slug,
        bundleId: data.bundleId,
        success: false,
        error: error && error.name === 'QuotaExceededError'
          ? 'The browser storage quota was exceeded'
          : (error instanceof Error ? error.message : String(error)),
        errorName: error && error.name,
      });
    }
    return;
  }

  if (data.type === 'CANCEL_TOPIC_UNIT') {
    if (data.bundleId && inFlightBundleIds.has(data.bundleId)) cancelledBundleIds.add(data.bundleId);
    const operation = data.bundleId && inFlightTopicOperations.get(data.bundleId);
    if (operation) {
      try { await operation; } catch { /* A canceled or failed save keeps its prior pointer. */ }
    }
    const active = data.slug && data.bundleId ? await verifyTopic(data.slug, data.bundleId) : null;
    reply({
      type: 'CANCEL_TOPIC_UNIT_RESULT',
      success: true,
      committed: !!active,
      slug: data.slug,
      bundleId: data.bundleId,
    });
    return;
  }

  if (data.type === 'VERIFY_TOPIC_UNIT') {
    const active = await verifyTopic(data.slug, data.bundleId);
    reply({
      type: 'VERIFY_TOPIC_UNIT_RESULT',
      slug: data.slug,
      bundleId: active ? active.pointer.bundleId : data.bundleId,
      success: !!active,
      metadata: active ? active.payload.metadata : null,
    });
    return;
  }

  if (data.type === 'GET_TOPIC_UNIT') {
    let active;
    if (data.bundleId) {
      const cacheName = TOPIC_BUNDLE_PREFIX + data.slug + '-' + data.bundleId;
      const verified = await verifyBundleCache(cacheName, data.slug, data.bundleId);
      if (verified) active = { ...verified, pointer: { bundleId: data.bundleId } };
    } else {
      active = await readTopicPointer(data.slug);
    }
    reply({
      type: 'GET_TOPIC_UNIT_RESULT',
      slug: data.slug,
      bundleId: active && active.pointer.bundleId,
      success: !!active,
      payload: active ? active.payload : null,
    });
    return;
  }

  if (data.type === 'LIST_TOPIC_UNITS') {
    reply({ type: 'LIST_TOPIC_UNITS_RESULT', success: true, topics: await listTopicUnits() });
    return;
  }

  if (data.type === 'PURGE_TOPIC_CACHE') {
    const index = await caches.open(TOPIC_INDEX_CACHE);
    await index.delete(topicIndexUrl(data.slug));
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(TOPIC_BUNDLE_PREFIX + data.slug + '-'))
      .map((name) => caches.delete(name)));
    const legacy = await caches.open(LEGACY_TOPICS_CACHE);
    await legacy.delete(absoluteUrl('/learn/' + data.slug));
    await legacy.delete(absoluteUrl('/learn/' + data.slug + '/'));
    reply({ type: 'PURGE_TOPIC_SUCCESS', slug: data.slug, success: true });
    return;
  }

  if (data.type === 'ENSURE_SHELL') {
    let shell = await readShellPointer();
    if (!shell || data.force) {
      try {
        await cacheShellRoutes();
        shell = await readShellPointer();
      } catch (error) {
        reply({
          type: 'ENSURE_SHELL_RESULT',
          success: false,
          error: error instanceof Error ? error.message : String(error),
        });
        return;
      }
    }
    reply({
      type: 'ENSURE_SHELL_RESULT',
      success: !!shell,
      bundleId: shell && shell.pointer.bundleId,
    });
    return;
  }

  if (data.type === 'ROLLBACK_TOPIC_UNIT') {
    const slug = data.slug;
    const bundleId = data.bundleId;
    if (!slug || !bundleId) {
      reply({ type: 'ROLLBACK_TOPIC_UNIT_RESULT', success: false, error: 'Slug and target bundle ID are required' });
      return;
    }
    const cacheName = TOPIC_BUNDLE_PREFIX + slug + '-' + bundleId;
    const verified = await verifyBundleCache(cacheName, slug, bundleId);
    if (!verified) {
      reply({ type: 'ROLLBACK_TOPIC_UNIT_RESULT', success: false, error: 'The requested historical bundle is incomplete or unavailable' });
      return;
    }
    const index = await caches.open(TOPIC_INDEX_CACHE);
    const pointerUrl = topicIndexUrl(slug);
    const pointer = {
      slug,
      bundleId,
      cacheName,
      savedAt: verified.manifest.savedAt || Date.now(),
      metadata: verified.manifest.metadata,
    };
    await index.put(pointerUrl, jsonResponse(pointer));
    reply({ type: 'ROLLBACK_TOPIC_UNIT_RESULT', success: true, slug, bundleId, metadata: verified.manifest.metadata });
    return;
  }

  if (data.type === 'PURGE_ALL_TOPICS') {
    await caches.delete(TOPIC_INDEX_CACHE);
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(TOPIC_BUNDLE_PREFIX) ||
        name.startsWith(TOPIC_STAGE_PREFIX) ||
        name === LEGACY_TOPICS_CACHE)
      .map((name) => caches.delete(name)));
    reply({ type: 'PURGE_ALL_TOPICS_RESULT', success: true });
  }
}

self.addEventListener('message', (event) => {
  event.waitUntil(handleMessage(event).catch((error) => {
    const port = event.ports && event.ports[0];
    if (port) {
      port.postMessage({
        type: 'OFFLINE_OPERATION_RESULT',
        requestId: event.data && event.data.requestId,
        success: false,
        error: error instanceof Error ? error.message : String(error),
      });
      port.close();
    }
  }));
});
