import Link from 'next/link';
import { launchSteps } from '@/src/data/launchPrompts';
import { instantiateBlueprint, projectBlueprints } from '@/src/data/projectBlueprints';
import type { ProjectV1 } from '@/src/lib/workspace/schema';

export function Blueprints({ create }: { create: (project: ProjectV1) => Promise<boolean> }) {
  return <section aria-labelledby="project-blueprints">
    <h2 id="project-blueprints">ابدأ بمشروع تدريبي</h2>
    <p>افتح ملف المثال في متصفّح حديث أو نزّله وافتحه مباشرة. إنشاء مشروع ينسخ الفكرة والمسار فقط، وتبقى كل النتائج بانتظار تجربتك.</p>
    {projectBlueprints.map(item => {
      const steps = launchSteps(item.kind);
      return <details key={item.id} id={item.id}>
        <summary>{item.title} · {item.level}</summary>
        <p>{item.brief}</p>
        <p>{item.requirements.join(' · ')}</p>
        <p>{item.scope}</p>
        <button type="button" onClick={() => void create(instantiateBlueprint(item))}>أنشئ نسخة من {item.title}</button>
        <a href={item.file} target="_blank" rel="noopener">جرّب {item.title} في تبويب جديد</a>
        <a download href={item.file}>نزّل ملف التدريب · <bdi dir="ltr">MIT</bdi></a>
        <h3>اختبر بنفسك</h3>
        <ol className="list-decimal ps-6">{item.checks.map(check => <li key={check}>{check}</li>)}</ol>
        <h3>مراحل التطبيق</h3>
        <p>تفتح خطوات الورشة والاستوديو مع المشروع النشط. استخدم القوالب كمسودات وكيّفها مع فكرتك.</p>
        <ol className="list-decimal ps-6">
          {item.stages.map(stage => {
            const step = steps.find(candidate => candidate.id === stage.step)!;
            return <li key={stage.template}>
              <p>{stage.output}</p>
              <Link prefetch={false} href={'/learn/' + step.lesson}>الدرس</Link>
              <Link prefetch={false} href={'/prompts/launch#launch-jump-' + step.id}>{step.title}</Link>
              <Link prefetch={false} href={'/prompts/studio#' + stage.template}>قالب الاستوديو</Link>
            </li>;
          })}
        </ol>
      </details>;
    })}
  </section>;
}
