import type { ReactNode } from 'react';
import { coursePageMetadata } from '@/src/app/metadata';

export const metadata = coursePageMetadata(
  'مختبر المخططات الثمانية',
  'تعرّف متى تستخدم كل مخطط، وقارن زوايا العرض وجرّب الاختيار على أمثلة تعليمية.',
);

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return <>{children}</>;
}
