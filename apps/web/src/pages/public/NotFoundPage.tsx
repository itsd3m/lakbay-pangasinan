import { Compass } from 'lucide-react';
import { DisplayHeading } from '../../components/brand/Brand';
import { ButtonLink } from '../../components/ui/Button';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <div className="page-wash">
      <div className="container-narrow flex flex-col items-center py-28 text-center">
        <span className="grid size-16 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Compass className="size-8" aria-hidden />
        </span>
        <p className="eyebrow mt-6">Error 404</p>
        <DisplayHeading lead="This path is" accent="uncharted." className="mt-3 text-4xl sm:text-5xl" />
        <p className="mt-4 max-w-md text-body">The page you were looking for doesn&rsquo;t exist or has moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/">Back to home</ButtonLink>
          <ButtonLink to="/sites" variant="outline">
            See destinations
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
