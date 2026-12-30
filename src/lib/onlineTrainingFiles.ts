import {BORROWHUB_ACCEPTANCE_PACK_RESOURCE} from '@/src/app/borrowhub/scenarioDraft';
import {PRODUCTION_CSV_SAMPLE_RESOURCES,productionCsvSampleAnchor} from '@/src/data/productionCsvSamples';
import type { TopicItem } from '@/src/types/topic';
import { standaloneLabAvailability } from '@/src/data/standaloneLabAvailability';
import { buildLabSourcePack, buildLabSourcePackArchiveRoot } from '@/src/data/buildLabSourcePacks';
import { includedDiagramSourceExercises, includedRelatedDiagramSources } from '@/src/data/diagramSourceExercises';
import { diagramDownloadFiles } from '@/src/data/diagramDownloadLookup';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES } from '@/src/data/productionSupplementDirectory';
import { PRODUCTION_WORKSHEETS, productionWorksheetPath } from '@/src/lib/productionAnchors';
import { COURSE_NEXT_ACTION_RESOURCE, LOCAL_LAB_LOG_RESOURCE } from '@/src/data/sharedTrainingResources';
import { MODEL_COMPARISON_LINKS } from '@/src/data/modelComparisonResourceMeta';
import {trainingFileEntryId} from './trainingFileIndex';
import type { TrainingFileIndexEntry, SupplementalTrainingEntry, ProductionDataTrainingEntry, CaseStudyTrainingEntry, ModelComparisonTrainingEntry } from './trainingFileIndex';
import { supplementalExampleDownloadFiles } from './homeCatalogServer';
import { supplementalExampleSourcePath } from '@/src/data/supplementalExampleSources';

export const ONLINE_TRAINING_FILES_PATH = '/learn/training-files';
export const LEARN_TRAINING_FILES_LINK_ID = 'learn-quick-training-files';

export type OnlineTrainingFile = Pick<TrainingFileIndexEntry,'kind'|'filename'|'path'|'label'> & { href:string };

export type OnlineSupplementalTrainingFile = Omit<SupplementalTrainingEntry, 'explanation'> & { href: string };
export type OnlineProductionDataFile=ProductionDataTrainingEntry & {href:string};
export type OnlineCaseStudyTrainingFile=CaseStudyTrainingEntry & {href:string};
export type OnlineModelComparisonFile=ModelComparisonTrainingEntry & {href:string};
export type OnlineTrainingListing = OnlineTrainingFile | OnlineSupplementalTrainingFile | OnlineProductionDataFile | OnlineCaseStudyTrainingFile | OnlineModelComparisonFile;

export function onlineModelComparisonFiles():OnlineModelComparisonFile[]{
  return MODEL_COMPARISON_LINKS.map(({filename,path,label,href})=>({kind:'model-comparison-materials',filename,path,label,href}));
}

export function onlineCaseStudyTrainingFiles():OnlineCaseStudyTrainingFile[]{
  return [{kind:'case-study-drafts',...BORROWHUB_ACCEPTANCE_PACK_RESOURCE}];
}

export function onlineProductionDataFiles():OnlineProductionDataFile[]{
  return PRODUCTION_CSV_SAMPLE_RESOURCES.map(sample=>({
    kind:'production-data',filename:sample.filename,path:sample.path,
    label:'محاضرة 18: '+sample.title,href:'/learn/production/18#'+productionCsvSampleAnchor(sample.filename),
  }));
}

// Separately discoverable; regular inventory remains unchanged.
export function onlineSupplementalTrainingFiles(topics: readonly TopicItem[]): OnlineSupplementalTrainingFile[] {
  return topics.flatMap(topic => supplementalExampleDownloadFiles(topic).map(file => ({
    kind: 'supplemental-examples' as const,
    filename: file.filename, path: supplementalExampleSourcePath({slug: topic.slug, filename: file.filename}),
    label: 'موضوع ' + topic.number + ': ' + topic.title,
    href: '/learn/' + topic.slug + '#' + file.anchor,
  })));
}

// Only public metadata and validated authored file destinations are projected.
// The archive path is for locating the file *after* extraction, not a site URL.
export function onlineTopicTrainingFiles(topics:readonly TopicItem[]):OnlineTrainingFile[] {
  const available=standaloneLabAvailability(topics);
  const topicLookup=new Map(topics.map(topic=>[topic.slug,topic]));
  const label=(topic:TopicItem)=>'موضوع '+topic.number+': '+topic.title;
  const result:OnlineTrainingFile[]=[];
  for(const topic of topics){
    const file=available.get(topic.slug);
    if(file) result.push({kind:'core-files',filename:file.filename,path:`course/topics/${topic.slug}/labs/${file.filename}`,label:label(topic),href:`/learn/${topic.slug}#${file.anchor}`});
    const pack=buildLabSourcePack(topic.slug,topic.htmlContent);
    if(pack) result.push({kind:'core-packs',filename:pack.filename,path:buildLabSourcePackArchiveRoot(pack)+'/README.md',label:label(topic),href:`/learn/${topic.slug}#${pack.anchor}`});
  }
  for(const card of [...includedDiagramSourceExercises(topics),...includedRelatedDiagramSources(topics)]){
    const topic=topicLookup.get(card.slug)!;
    const downloads=diagramDownloadFiles(topic);
    for(const file of card.files){
      const download=downloads.find(item=>item.filename===file.filename);
      if(download)result.push({kind:'diagram-files',filename:file.filename,path:file.path,label:label(topic),href:`/learn/${topic.slug}#${download.anchor}`});
    }
  }
  return result;
}

export function onlineTrainingFiles(topics:readonly TopicItem[]):OnlineTrainingFile[] {
  const result=onlineTopicTrainingFiles(topics);
  for(const entry of PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES)result.push({kind:'production-files',filename:entry.resource.filename,path:entry.resource.path,label:'محاضرة '+entry.resource.lesson+': '+entry.title,href:entry.lookup.href});
  for(const worksheet of PRODUCTION_WORKSHEETS)result.push({kind:'production-worksheets',filename:worksheet.artifact,path:'resources/production-worksheets/'+worksheet.artifact,label:'محاضرة '+worksheet.lesson+': '+worksheet.title,href:productionWorksheetPath(worksheet.lesson,worksheet.id)});
  result.push({kind:'training-log',filename:LOCAL_LAB_LOG_RESOURCE.filename,path:LOCAL_LAB_LOG_RESOURCE.path,label:'نسخة فارغة لكل تجربة',href:LOCAL_LAB_LOG_RESOURCE.href});
  result.push({kind:'next-action-card',filename:COURSE_NEXT_ACTION_RESOURCE.filename,path:COURSE_NEXT_ACTION_RESOURCE.path,label:'بطاقة فارغة لاستئناف خطوة واحدة',href:COURSE_NEXT_ACTION_RESOURCE.href});
  return result;
}


// Minimal public projection shared by directory recovery surfaces. The href
// is generated from a reviewed archive path, never from the pasted query.
export type TrainingDirectoryShortcut = Pick<OnlineTrainingListing,'filename'|'path'|'label'|'href'>;
export function onlineTrainingDirectoryShortcuts(topics:readonly TopicItem[]):TrainingDirectoryShortcut[]{
  return [...onlineTrainingFiles(topics),...onlineSupplementalTrainingFiles(topics),
    ...onlineProductionDataFiles(),...onlineCaseStudyTrainingFiles(),...onlineModelComparisonFiles()]
    .map(({filename,path,label})=>({filename,path,label,href:ONLINE_TRAINING_FILES_PATH+'#'+trainingFileEntryId(path)}));
}
