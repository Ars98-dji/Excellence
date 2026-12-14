import { Link } from 'react-router-dom';
import { cn } from '@/lib/format';

export default function Logo({ inverted = false, to = '/' }: { inverted?: boolean; to?: string }) {
    return (
        <Link to={to} className="inline-flex items-baseline gap-1.5" aria-label="L'Excellence">
            <span className={cn('font-display text-[26px] font-semibold italic leading-none tracking-tight', inverted ? 'text-white' : 'text-ink')}>
                L’Excellence
            </span>
            <span className="size-1.5 rounded-full bg-brass-light" aria-hidden />
        </Link>
    );
}
