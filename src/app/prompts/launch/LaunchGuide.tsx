'use client';

import { useEffect, useRef, useState } from 'react';
import {ProjectBackupButton} from '@/src/components/ProjectBackupButton';
import Link from 'next/link';
import { ArrowLeft, Check, Circle, CircleDot, Download, ExternalLink, LifeBuoy, ListOrdered, Save } from 'lucide-react';
import { CopyTextDirectoryScope, CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import { BidiText } from '@/src/components/BidiText';
import { launchSteps, phases, type Hosting } from '@/src/data/launchPrompts';
import {
  emptyLaunch, LAUNCH_KEY, launchPrompt, launchReport, NOTE_LIMIT, PROJECT_LIMIT,
  publicAddress, readLaunch, resumeFrom, type LaunchDraft,
} from '@/src/lib/launchGuide';
import { ReleaseGuide } from './ReleaseGuide';
import { StackAdvice } from './StackAdvice';
import {useWorkspace} from '@/src/lib/workspace/useWorkspace';
import styles from './launch.module.css';

const tracks: Array<[Hosting, string, string]> = [
  ['static', 'موقع يعمل في المتصفح', 'مثلاً صفحة تعريفيّة أو قائمة واجبات على جهاز واحد. لا مفاتيح سرية أو خادم لتشغيل الموقع.'],
  ['server', 'تطبيق يحتاج خادمًا', 'مثلاً حسابات خاصة أو بيانات مشتركة بين جهازين أو كود يحتاج تشغيلًا على الخادم.'],
];

export function LaunchGuide() {
  const workspace=useWorkspace();
  return <Workshop key={workspace.active?.id ?? 'legacy'} workspace={workspace}/>;
}

function Workshop({workspace}:{workspace:ReturnType<typeof useWorkspace>}) {
  const {active,store,persistent}=workspace;
  const record=useRef(active);
  const queue=useRef(Promise.resolve());
  const pending=useRef(0);
  const failed=useRef(false);
  const [saving,setSaving]=useState(false);
  const [draft, setDraft] = useState<LaunchDraft>(emptyLaunch);
  const [ready, setReady] = useState(false);
  const [remember, setRemember] = useState(false);
  const [storageError, setStorageError] = useState('');
  const saved = useRef<string | null>(null);
  const [repair, setRepair] = useState(false);
  const [problem, setProblem] = useState('');
  const [checked, setChecked] = useState(false);
  const [review, setReview] = useState<number | null>(null);
  const current = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => {
    if(!workspace.ready)return;
    if(active){
      setDraft(active.launch);
      setReady(true);
      return;
    }
    try {
      const raw = window.localStorage.getItem(LAUNCH_KEY);
      if (raw !== null) {
        const old = readLaunch(raw);
        if (old) {
          saved.current = raw;
          setDraft(old);
          setRemember(true);
        } else {
          setStorageError('تعذّرت قراءة النسخة المحفوظة. بقيت كما هي. تقدر تتابع هنا وتنزّل ملخصك.');
        }
      }
    } catch { setStorageError('الحفظ غير متاح في هذا المتصفح. نزّل الملخص قبل المغادرة.'); }
    setReady(true);
  }, [workspace.ready,active]);

  function saveProject(launch:LaunchDraft){
    pending.current++;
    setSaving(true);
    queue.current=queue.current.then(async()=>{
      if(failed.current)return;
      const p=record.current;
      const result=await store.save({...p,launch},p.revision);
      if(result.status==='ok')record.current=result.value;
      else {
        failed.current=true;
        setStorageError(result.status==='conflict'
          ? 'تغيّر المشروع أو حُذف في تبويب آخر. نزّل مسودتك ثم أعد التحميل.'
          : 'تعذّر الحفظ. نزّل مسودتك قبل المغادرة.');
      }
    }).finally(()=>{if(!--pending.current)setSaving(false);});
  }

  function persist(next: LaunchDraft, enable: boolean) {
    try {
      if (localStorage.getItem(LAUNCH_KEY) !== saved.current) {
        setStorageError('تغيّرت النسخة في تبويب آخر. أوقفنا الحفظ هنا حتى لا تُستبدل. نزّل ملخّصك ثم أعد تحميل الصفحة.');
        setRemember(false);
        return;
      }
      const value = enable ? JSON.stringify(next) : null;
      if (value === null) localStorage.removeItem(LAUNCH_KEY);
      else localStorage.setItem(LAUNCH_KEY, value);
      saved.current = value;
      setRemember(enable);
    } catch {
      setRemember(false);
      setStorageError('تعذّر تحديث الحفظ. قد تبقى نسخة أقدم على الجهاز. نزّل ملخصك قبل المغادرة.');
    }
  }

  const index = draft.results.length;
  const steps = launchSteps(draft.hosting);
  const step = steps[index];
  const finished = index === steps.length;
  const prompt = launchPrompt(draft, repair ? problem : undefined);
  const url = publicAddress(draft.url);
  const needsPath = step?.id === 'design' && draft.hosting === 'undecided';
  const needsLink = step?.id === 'live' && !url;
  const canAdvance = ready && !repair && draft.idea.trim() && draft.note.trim() && checked && !needsPath && !needsLink;
  const report = launchReport(draft);

  function update(next: LaunchDraft) {
    setDraft(next);
    if (next.idea !== draft.idea || next.hosting !== draft.hosting || next.url !== draft.url || next.results !== draft.results) setChecked(false);
    if(active)saveProject(next);
    else if (remember) persist(next, true);
  }
  function move(next: LaunchDraft) {
    moveFocus.current = true;
    setReview(null);
    setProblem('');
    setRepair(false);
    update(next);
  }
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    current.current?.focus({preventScroll: true});
    current.current?.scrollIntoView({block: 'start'});
  }, [index]);

  return (
    <div dir="rtl" className={styles.shell + " studio-launch"}>
      <nav className={styles.row} aria-label="أدوات المشروع">
        <Link href="/prompts" className={styles.link}>مكتبة البرومبتات</Link>
        <Link href="/projects" className={styles.link}>{active?'مشاريعي · '+active.title:'مشاريعي'}</Link>
        <Link href="/prompts/studio" prefetch={false} className={styles.link}>استوديو البرومبتات</Link>
      </nav>
      {active&&<p role="status">{saving?'جارٍ تحديث المشروع…':storageError|| (persistent?'المشروع محفوظ على الجهاز':'جلسة مؤقتة. نزّل نسخة قبل المغادرة.')}</p>}
      {workspace.error&&<p role="alert">{workspace.error}</p>}
      <header className={styles.hero}>
        <div>
          <p className={styles.kicker}>ورشة المبتدئ · {steps.length} خطوة</p>
          <h1>من الفكرة إلى رابط حي</h1>
          <p>انسخ برومبت واحدًا إلى مساعدك، جرّب المطلوب، واكتب ما حصل. سنضيف ملخّصك للبرومبت التالي تلقائيًا.</p>
        </div>
        <div className={styles.progress} role="status">
          <strong>أنجزت {index} من {steps.length}</strong>
          <progress value={index} max={steps.length} aria-label="الخطوات التي أكّدت نتيجتها" />
          <a href="#launch-plan" className={styles.link}><ListOrdered size={18} aria-hidden />شوف الخطة كاملة</a>
          <a href="#launch-save" className={styles.link}><Save size={18} aria-hidden />خيارات حفظ التقدّم</a>
        </div>
      </header>
      <ol className="studio-phases" aria-label="مراحل بناء المشروع">
        {phases.map((phase, i) => {
          const start = steps.findIndex(item => item.phase === phase);
          const length = steps.filter(item => item.phase === phase).length;
          const passed = index >= start + length;
          return <li key={phase} data-complete={passed} aria-current={!passed && index >= start ? 'step' : undefined}>
            <span>{passed ? <Check size={18} aria-label="مكتملة" /> : i + 1}</span>
            <strong>{phase}</strong>
          </li>;
        })}
      </ol>
      <noscript>فعّل JavaScript لتخصيص البرومبتات وحفظ التقدّم. يمكنك قراءة خطوات المسار في الخطة أدناه.</noscript>
      <div className={styles.layout}>
        <div className={styles.stack}>
          {step ? <section className={styles.card} aria-labelledby="launch-step">
            <p className={styles.kicker}>{step.phase} · الخطوة {index + 1} من {steps.length}</p>
            <h2 ref={current} tabIndex={-1} id="launch-step">{step.title}</h2>
            <p>{step.action}</p>
            {index === 0 && <>
              <label htmlFor="launch-idea">شو بدّك تبني؟</label>
              <textarea id="launch-idea" rows={2} maxLength={PROJECT_LIMIT} value={draft.idea} disabled={!ready}
                placeholder="مثلاً، بدي أرتّب واجباتي وأتابع شو أنجزت" onChange={e => update({...draft, idea: e.target.value})} />
              {!draft.idea && <button className={styles.soft} disabled={!ready} onClick={() => update({...draft, idea:'بدي أرتّب واجباتي وأتابع شو أنجزت قبل موعد التسليم.'})}>جرّب فكرة الواجبات</button>}
              <details>
                <summary>وين ألصق البرومبت؟</summary>
                <p>افتح محادثة مع مساعد ذكاء اصطناعي والصق النص كاملًا. عند البرمجة استخدم محرّرًا فيه وكيل يستطيع قراءة مجلد مشروعك، أو اطلب أسماء الملفات والكود وطريقة تجربته يدويًا. استمر في نفس المحادثة متى أمكن.</p>
              </details>
            </>}
            {index > 0 && <details key={step.id}>
              <summary>فكرتك وما أنجزته حتى الآن</summary>
              <p>{draft.idea}</p>
              <ol className="list-decimal ps-5">{draft.results.map((result, i) => <li key={steps[i].id}><strong>{steps[i].title}</strong> · {result}</li>)}</ol>
            </details>}
            <div className={styles.box}>
              <div className={styles.row}>
                <label htmlFor="launch-text">{repair ? 'برومبت حلّ العائق' : 'برومبت الخطوة'}</label>
                <button className={styles.soft} aria-pressed={repair} disabled={!ready} onClick={() => {setRepair(!repair); setChecked(false);}}>
                  <LifeBuoy size={17} aria-hidden />{repair ? 'ارجع لبرومبت الخطوة' : 'تعثّرت؟'}
                </button>
              </div>
              {repair && <>
                <label htmlFor="launch-problem">شو توقعت وشو صار؟ احذف الأسرار أولًا.</label>
                <textarea id="launch-problem" rows={2} maxLength={500} value={problem} onChange={e => setProblem(e.target.value)} />
              </>}
              <textarea dir="rtl" key={step.id + String(repair)} id="launch-text" readOnly rows={7} value={prompt} onFocus={e => e.currentTarget.select()} />
              <div className={styles.row}>
                <CopyTextDirectoryScope>
                  <CopyTextWithFallback key={prompt} text={prompt} contextLabel={repair ? 'حل العائق' : step.title} />
                </CopyTextDirectoryScope>
                <a href={'/learn/' + step.lesson} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  شرح مرتبط بالخطوة <ExternalLink size={15} aria-hidden />
                </a>
              </div>
              <small>النص يشمل ملخّصاتك السابقة. راجعه قبل النسخ. لا تكتب كلمات مرور أو مفاتيح أو بيانات شخصية.</small>
            </div>
            <p><strong>المطلوب منك · </strong><BidiText text={step.output} /></p>
            {step.id === 'design' && <StackAdvice hosting={draft.hosting} onApply={hosting => update({...draft, hosting})} />}
            {step.id === 'design' && <fieldset className={styles.options}>
              <legend>أي طريق يناسب مشروعك؟</legend>
              {tracks.map(([value, title, detail]) => <label key={value}>
                <input type="radio" name="hosting" checked={draft.hosting === value} onChange={() => update({...draft, hosting:value})} />
                <span>{title}<small>{detail}</small></span>
              </label>)}
              <small>إذا لسه محتار، انسخ البرومبت أولًا واسأل المرشد عن الفرق. الاختيار يغيّر خطوات الحفظ والنشر.</small>
            </fieldset>}
            {(step.id === 'design' || step.id === 'preflight' || step.id === 'release' || step.phase === phases[3]) &&
              <ReleaseGuide hosting={draft.hosting} />}
            {step.id === 'host' && <a className={styles.link} target="_blank" rel="noopener noreferrer"
              href={draft.hosting === 'server' ? 'https://render.com/docs/web-services' : 'https://docs.netlify.com/deploy/create-deploys/'}>
              دليل {draft.hosting === 'server' ? 'Render' : 'Netlify'} الرسمي <ExternalLink size={15} aria-hidden />
            </a>}
            <div className={styles.example}><strong>مثال للتوضيح · </strong><BidiText text={step.example} /></div>
            {step.id === 'live' && <>
              <label htmlFor="launch-url">رابط الواجهة النهائي</label>
              <input id="launch-url" dir="ltr" type="url" maxLength={500} placeholder="https://…" value={draft.url}
                onChange={e => update({...draft, url:e.target.value})} aria-describedby="url-guide" />
              <small id="url-guide">اكتب رابط HTTPS باسم نطاق عام، دون رموز دخول أو معاملات أو جزء بعد #. نفحص الصيغة فقط. الرابط لا يدخل في البرومبت.</small>
              {draft.url && !url && <p role="alert">راجع عنوان الزوّار. رابط localhost أو عنوان IP لا يصلح هنا.</p>}
              {url && <a href={url} target="_blank" rel="noopener noreferrer" className={styles.link}>افتح موقعك بتبويب جديد <ExternalLink size={16} aria-hidden /></a>}
            </>}
            <label htmlFor="launch-note">ملخّص نتيجتك بكلماتك</label>
            <textarea id="launch-note" rows={3} placeholder="اكتب قرارك أو ما شاهدته فعلًا، وما بقي دون فحص." value={draft.note}
              disabled={!ready} maxLength={NOTE_LIMIT} onChange={e => update({...draft, note:e.target.value})} />
            <label className={styles.confirm}><input type="checkbox" disabled={!ready || repair} checked={checked} onChange={e => setChecked(e.target.checked)} />
              <span>تأكّدت بنفسي · <BidiText text={step.check} /></span>
            </label>
            {!canAdvance && <small id="next-help">{repair ? 'بعد حل العائق ارجع لبرومبت الخطوة وأعد الفحص.' : !draft.idea.trim() ? 'اكتب فكرتك أو اختر المثال.' : needsPath ? 'حدّد طريقة الحفظ والنشر بعد مراجعة الاختيار.' : needsLink ? 'أدخل رابط الموقع النهائي لتكمل.' : !draft.note.trim() ? 'اكتب نتيجة قصيرة قبل المتابعة.' : 'ضع علامة التحقّق بعد تجربة المطلوب.'}</small>}
            <button className={styles.primary} disabled={!canAdvance} aria-describedby={!canAdvance ? 'next-help' : undefined}
              onClick={() => move({...draft, results:[...draft.results, draft.note.trim()], note:''})}>
              {step.id === 'live' ? 'أنهِ المسار واعرض ملخّصي' : 'الخطوة التالية'} <ArrowLeft size={18} aria-hidden />
            </button>
          </section> : <section className={styles.card}>
            <p className={styles.kicker}>سجلّك الشخصي · {index} خطوة</p>
            <h2 id="launch-step" tabIndex={-1} ref={current}>أكملت تجربة موقعك كزائر</h2>
            <p>حسب تأكيدك، جرّبت هذا الإصدار. لا تقوم الورشة بفحص الرابط أو نشره.</p>
            {url && <a className={styles.link} href={url} dir="ltr" target="_blank" rel="noopener noreferrer">{url}</a>}
            <p>{draft.results[index - 1]}</p>
            <p>قبل مشاركة الرابط تأكّد من إزالة بيانات التدريب الخاصة، وراجع أول ملاحظات الزوار وسجلّ الأخطاء غدًا.</p>
            <Link className={styles.link} href="/learn/project-portfolio-entry">حوّل تجربتك إلى صفحة في ملف إنجازك</Link>
          </section>}
          <section className={styles.card} aria-label="ملخّص المشروع">
            <h2>احتفظ بشغلك</h2>
            <details><summary>اعرض الملخّص</summary><p className="whitespace-pre-wrap">{report}</p></details>
            <a className={styles.link} href={'data:text/plain;charset=utf-8,' + encodeURIComponent(report.replace(/[\uD800-\uDFFF]/gu, '�'))} download="my-project.txt">
              <Download size={16} aria-hidden />نزّل ملخّص المشروع
            </a>
            {!active&&<button type="button" className={styles.soft} disabled={!ready} onClick={() => {
              if (window.confirm('تبدأ مشروعًا جديدًا؟ سيُمسح تقدّم هذا المسار من التبويب والنسخة المحلية المفعّلة. نزّل الملخّص أولًا إذا بدك تحتفظ فيه.')) {
                if (remember) persist(emptyLaunch, false);
                setDraft(emptyLaunch);
                setChecked(false);
                setRepair(false);
                setProblem('');
                setReview(null);
                window.scrollTo(0, 0);
              }
            }}>ابدأ مشروعًا جديدًا</button>}
          </section>
        </div>
        <aside className={styles.stack}>
          <section className={styles.card} aria-labelledby="launch-save">
            <h2 id="launch-save" tabIndex={-1}>كمّل من وين وقفت</h2>
            {active?<><p>{active.title}</p>
              <ProjectBackupButton className={styles.link} project={{...record.current,launch:draft}} label="نزّل مسودتك الخاصة"/>
              <Link href="/projects" className={styles.link}>تبديل المشروع</Link>
            </>:<><label className={styles.confirm}>
              <input type="checkbox" disabled={!ready || !!storageError} checked={remember} onChange={e => persist(draft, e.target.checked)} />
              احفظ تقدّمي على هذا المتصفح
            </label>
            <small>{remember ? 'الحفظ مفعّل للفكرة والملخّصات والرابط. إلغاء التحديد يحذف النسخة المحلية فقط.' : 'بدون الحفظ يبقى عملك حتى تغادر الصفحة أو تحدّثها. ملخّص التنزيل للقراءة فقط.'}</small></>}
            {storageError && <p role="alert">{storageError}</p>}
          </section>
          <nav className={styles.card} aria-labelledby="launch-plan">
            <h2 id="launch-plan" tabIndex={-1}>خطة المشروع</h2>
            <small>افتح أي عنوان لمعرفة المطلوب. الخطوة الحالية مميّزة باللون.</small>
            {phases.map(phase => <div key={phase} className={styles.phase}>
              <h3>{phase}</h3>
              {steps.map((item, i) => item.phase === phase && <div key={item.id}>
                <button id={"launch-jump-" + item.id} className={styles.jump} aria-current={index === i ? 'step' : undefined} aria-expanded={review === i}
                  onClick={() => setReview(review === i ? null : i)}>
                  {index > i ? <Check size={17} aria-label="مكتملة" /> : index === i ? <CircleDot size={17} aria-hidden /> : <Circle size={15} aria-hidden />}
                  <span>{i + 1}. {item.title}</span>
                </button>
                {review === i && <div className={styles.review}>
                  <p>{draft.results[i] || item.output}</p>
                  {i < index ? <>
                    <small>العودة للتعديل تلغي نتائج هذه الخطوة وما بعدها. نزّل الملخّص أولًا إذا احتجته.</small>
                    <button className={styles.soft} onClick={() => {
                      if (window.confirm('هل تريد إعادة هذه الخطوة وإلغاء النتائج التالية لها؟')) move(resumeFrom(draft, i));
                    }}>عدّل من هنا</button>
                  </> : <a className={styles.link} href="#launch-step">ارجع للخطوة الحالية</a>}
                </div>}
              </div>)}
            </div>)}
            <a className={styles.link} href="#launch-step">ارجع {finished ? 'للنتيجة' : 'للخطوة الحالية'}</a>
          </nav>
        </aside>
      </div>
    </div>
  );
}
