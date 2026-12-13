import { writeFileSync } from 'node:fs';
import { getAllTopics } from '../src/lib/topicRegistry';

const path = 'src/data/topic-identities.json';
const pairs = getAllTopics().map(({ id, slug }) => [id, slug]);
const lines = pairs.map(pair => `  ${JSON.stringify(pair)}`);
writeFileSync(path, `[\n${lines.join(',\n')}\n]\n`, 'utf8');
console.log(`Updated ${pairs.length} topic identities in ${path}`);
