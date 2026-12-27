'use client';

import { useState } from 'react';
import type { ProjectV1 } from '@/src/lib/workspace/schema';
import { backup, downloadFile } from '@/src/lib/workspace/transfer';

// Build the file on demand so typing a launch note does not serialize the whole project.
export function ProjectBackupButton({ project, label, className }: {
  project: ProjectV1;
  label: string;
  className?: string;
}) {
  const [error, setError] = useState('');
  function download() {
    setError('');
    try {
      downloadFile('project.v1.json', new Blob([backup(project)], { type: 'application/json' }));
    } catch (e) {
      setError(e instanceof Error && e.constructor === Error ? e.message : 'تعذّر تجهيز النسخة. احتفظ بنصّك وأعد المحاولة.');
    }
  }
  return <>
    <button type="button" className={className} onClick={download}>{label}</button>
    {error && <p role="alert">{error}</p>}
  </>;
}
