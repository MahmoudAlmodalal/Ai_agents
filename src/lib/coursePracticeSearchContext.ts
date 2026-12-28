import {exampleSearchPracticeContexts,type ExampleDirectoryTopic} from './exampleDirectory';
import {pythonDataPracticeExamples} from './pythonDataPracticeExamples';
import {sqlitePracticeExamples} from './sqlitePracticeExamples';
import {frameworkPracticeExamples} from './frameworkPracticeExamples';
import {postgresPracticeExamples} from './postgresPracticeExamples';
import {nodePracticeExamples} from './nodePracticeExamples';
import {cachePracticeExamples} from './cachePracticeExamples';
import {typescriptPracticeExamples} from './typescriptPracticeExamples';
import {gitPracticeExamples} from './gitPracticeExamples';
import {browserPracticeExamples} from './browserPracticeExamples';

// Resolve against the supplied lesson directory, not a global assumption about
// a file extension or a cached/offline copy of that lesson.
export function coursePracticeSearchContexts(topics:readonly ExampleDirectoryTopic[]){
  return exampleSearchPracticeContexts([
    ...pythonDataPracticeExamples(topics),...sqlitePracticeExamples(topics),
    ...cachePracticeExamples(topics),...frameworkPracticeExamples(topics),...postgresPracticeExamples(topics),
    ...nodePracticeExamples(topics),...typescriptPracticeExamples(topics),...gitPracticeExamples(topics),...browserPracticeExamples(topics),
  ]);
}
