import { useEffect } from 'react';

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · Lakbay Pangasinan` : 'Lakbay Pangasinan — Heritage & travel guide';
  }, [title]);
}
