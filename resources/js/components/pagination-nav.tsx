import { Link } from '@inertiajs/react';

import { Button } from '@/components/ui/button';

export type Paginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: Array<{ url: string | null; label: string; active: boolean }>;
};

interface PaginationNavProps {
    paginator: Paginator<unknown>;
}

export default function PaginationNav({ paginator }: PaginationNavProps) {
    const { current_page, last_page, from, to, total, links } = paginator;

    const relativeUrl = (url: string | null): string | null => {
        if (!url) return null;
        if (typeof window === 'undefined') return url;

        try {
            const parsed = new URL(url, window.location.origin);
            return `${parsed.pathname}${parsed.search}${parsed.hash}`;
        } catch {
            return url;
        }
    };

    if (total === 0) return null;

    const pageLinks = links.filter((link) => {
        const label = link.label.replace(/&laquo;|&raquo;/g, '').trim();
        return /^\d+$/.test(label);
    });

    return (
        <div className="flex flex-col gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
                Showing <span className="font-medium text-foreground">{from ?? 0}</span> to{' '}
                <span className="font-medium text-foreground">{to ?? 0}</span> of{' '}
                <span className="font-medium text-foreground">{total}</span> results
            </p>

            <nav className="flex items-center gap-2" aria-label="Pagination">
                {relativeUrl(links[0]?.url ?? null) ? (
                    <Button asChild variant="outline" size="sm">
                        <Link href={relativeUrl(links[0].url)!} preserveScroll>
                            Previous
                        </Link>
                    </Button>
                ) : (
                    <Button variant="outline" size="sm" disabled>Previous</Button>
                )}

                <div className="hidden items-center gap-1 sm:flex">
                    {pageLinks.map((link) => {
                        const url = relativeUrl(link.url);
                        if (!url) {
                            return (
                                <Button key={link.label} variant="outline" size="sm" className="min-w-9 px-2" disabled>
                                    {link.label}
                                </Button>
                            );
                        }

                        return (
                            <Button
                                key={link.label}
                                asChild
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                className="min-w-9 px-2"
                            >
                                <Link
                                    href={url}
                                    preserveScroll
                                    aria-current={link.active ? 'page' : undefined}
                                >
                                    {link.label}
                                </Link>
                            </Button>
                        );
                    })}
                </div>

                <span className="px-1 text-sm text-muted-foreground sm:hidden">
                    {current_page} / {last_page}
                </span>

                {relativeUrl(links.at(-1)?.url ?? null) ? (
                    <Button asChild variant="outline" size="sm">
                        <Link href={relativeUrl(links.at(-1)!.url)!} preserveScroll>
                            Next
                        </Link>
                    </Button>
                ) : (
                    <Button variant="outline" size="sm" disabled>Next</Button>
                )}
            </nav>
        </div>
    );
}
