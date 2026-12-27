import { coursePageMetadata } from '@/src/app/metadata';
import Projects from './Projects';

export const metadata = coursePageMetadata('مشاريعي', 'أنشئ مشروعك التدريبي واستعد مسودة ورشتك على هذا الجهاز.');

export default function ProjectsPage() {
  return <Projects />;
}
