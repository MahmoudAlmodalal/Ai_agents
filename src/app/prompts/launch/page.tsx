import { coursePageMetadata } from '@/src/app/metadata';
import { LaunchGuide } from './LaunchGuide';

export const metadata = coursePageMetadata(
  'من الفكرة إلى رابط حي',
  'برومبتات متسلسلة للمبتدئ تساعدك على بناء أول نسخة واختبارها ونشرها والتحقق منها كزائر.',
);

export default function LaunchPage() {
  return <LaunchGuide />;
}
