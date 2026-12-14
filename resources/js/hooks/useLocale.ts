import { useTranslation } from 'react-i18next';
import type { Locale } from '@/lib/types';

/** Current UI language, used in query keys so localized data refetches on switch. */
export function useLocale(): Locale {
    const { i18n } = useTranslation();
    return i18n.language?.startsWith('en') ? 'en' : 'fr';
}
