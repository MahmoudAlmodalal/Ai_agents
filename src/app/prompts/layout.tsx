import type {ReactNode} from 'react';
import {CopyTextDirectoryScope} from '@/src/components/CopyTextScope';

// Keep a pending browser write guarded when a learner navigates from one
// prompt to another, or back to the library and its generator. The layout
// belongs to this tab's prompt routes; it does not claim a cross-tab lock.
export default function PromptsLayout({children}:{children:ReactNode}){
  return <CopyTextDirectoryScope>{children}</CopyTextDirectoryScope>;
}
