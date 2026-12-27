import type {ExampleDirectoryTopic} from './exampleDirectory';
import {resolvePracticeExamples} from './frameworkPracticeExamples';
import {LOCAL_LABS} from '../data/localLabs';
import {STANDALONE_PYTHON_LABS} from '../data/standalonePythonLabs';
import {STANDALONE_FRAMEWORK_LABS} from '../data/standaloneFrameworkLabs';
import {SUPPLEMENTAL_EXAMPLE_SOURCES} from '../data/supplementalExampleSources';

// Every optional Python group shares this exclusion rule. Promotion to a
// canonical lab or separately downloadable source removes its copy-only card.
export function resolvePythonCopyOnlyPracticeExamples<T extends {slug:string;anchor:string;filename:string}>(topics:readonly ExampleDirectoryTopic[],candidates:readonly T[]){
  const key=(entry:{slug:string;anchor:string})=>entry.slug+'#'+entry.anchor;
  const excluded=new Set([...LOCAL_LABS,...STANDALONE_PYTHON_LABS,...STANDALONE_FRAMEWORK_LABS,...SUPPLEMENTAL_EXAMPLE_SOURCES].map(key));
  return resolvePracticeExamples(topics,candidates.filter(candidate=>!excluded.has(key(candidate))));
}
