import { useTranslation } from 'react-i18next';
import { ButtonLink } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function NotFound() {
    const { t } = useTranslation();
    useDocumentTitle(t('errors.notFoundTitle'));
    return (
        <div className="container-page flex flex-col items-center py-28 text-center">
            <p className="font-display text-6xl text-brass">404</p>
            <h1 className="mt-4 text-3xl">{t('errors.notFoundTitle')}</h1>
            <p className="mt-3 max-w-md text-stone-600">{t('errors.notFoundText')}</p>
            <ButtonLink to="/" className="mt-8">{t('errors.home')}</ButtonLink>
        </div>
    );
}
