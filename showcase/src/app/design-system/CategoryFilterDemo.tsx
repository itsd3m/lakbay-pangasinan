'use client';

import { useState } from 'react';
import { CategoryFilter, type CategoryValue } from '@/components/molecules/CategoryFilter';

/** Interactive example for the design-system page. */
export function CategoryFilterDemo() {
  const [value, setValue] = useState<CategoryValue>('NATURAL');
  return <CategoryFilter value={value} onChange={setValue} counts={{ ALL: 11, NATURAL: 5, HISTORICAL: 3, RELIGIOUS: 3 }} />;
}
