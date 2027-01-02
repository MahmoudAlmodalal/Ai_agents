'use client';

import type {ReactNode} from 'react';
import {ProductionReadingScope,ProductionReference,ProductionReferenceStatus} from './ProductionReadingScope';

export function ReleaseReadingScope({children}:{children:ReactNode}){
  return <ProductionReadingScope kind="release">{children}</ProductionReadingScope>;
}
export const ReleaseReference=ProductionReference;
export const ReleaseReferenceStatus=ProductionReferenceStatus;
