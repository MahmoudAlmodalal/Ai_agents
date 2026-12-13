import type { ReactNode } from 'react';
import { coursePageMetadata } from '@/src/app/metadata';

export const metadata = coursePageMetadata(
  'دليل الأدوات حسب مرحلة المشروع',
  'قارن أدوات المسار ووكلاء البرمجة، واختَر ما يخدم مخرجك الحالي بدل تجهيز كل الأدوات قبل البدء.',
);

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return <>{children}</>;
}
