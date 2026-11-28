import * as React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const CarouselContext = React.createContext(null);

function useCarousel() {
    const context = React.useContext(CarouselContext);
    if (!context) throw new Error('useCarousel must be used within a <Carousel />');
    return context;
}

const Carousel = React.forwardRef(({ orientation = 'horizontal', className, children, ...props }, ref) => {
    const contentRef = React.useRef(null);
    const [canScrollPrev, setCanScrollPrev] = React.useState(false);
    const [canScrollNext, setCanScrollNext] = React.useState(true);

    const updateScrollState = React.useCallback(() => {
        const element = contentRef.current;
        if (!element) return;

        if (orientation === 'horizontal') {
            setCanScrollPrev(element.scrollLeft > 4);
            setCanScrollNext(element.scrollLeft + element.clientWidth < element.scrollWidth - 4);
        } else {
            setCanScrollPrev(element.scrollTop > 4);
            setCanScrollNext(element.scrollTop + element.clientHeight < element.scrollHeight - 4);
        }
    }, [orientation]);

    const scrollPrev = React.useCallback(() => {
        const element = contentRef.current;
        if (!element) return;
        element.scrollBy({ left: orientation === 'horizontal' ? -300 : 0, top: orientation === 'vertical' ? -300 : 0, behavior: 'smooth' });
    }, [orientation]);

    const scrollNext = React.useCallback(() => {
        const element = contentRef.current;
        if (!element) return;
        element.scrollBy({ left: orientation === 'horizontal' ? 300 : 0, top: orientation === 'vertical' ? 300 : 0, behavior: 'smooth' });
    }, [orientation]);

    React.useEffect(() => {
        updateScrollState();
        const element = contentRef.current;
        element?.addEventListener('scroll', updateScrollState);
        window.addEventListener('resize', updateScrollState);
        return () => {
            element?.removeEventListener('scroll', updateScrollState);
            window.removeEventListener('resize', updateScrollState);
        };
    }, [updateScrollState]);

    return (
        <CarouselContext.Provider value={{ contentRef, orientation, scrollPrev, scrollNext, canScrollPrev, canScrollNext }}>
            <div ref={ref} className={cn('relative', className)} role="region" aria-roledescription="carousel" {...props}>{children}</div>
        </CarouselContext.Provider>
    );
});
Carousel.displayName = 'Carousel';

const CarouselContent = React.forwardRef(({ className, ...props }, ref) => {
    const { contentRef, orientation } = useCarousel();

    const setRefs = React.useCallback((element) => {
        contentRef.current = element;
        if (typeof ref === 'function') ref(element);
        else if (ref) ref.current = element;
    }, [contentRef, ref]);

    return (
        <div
            ref={setRefs}
            className={cn(
                'scrollbar-hide flex overflow-auto scroll-smooth',
                orientation === 'horizontal' ? 'flex-row' : 'h-[420px] flex-col',
                className,
            )}
            {...props}
        />
    );
});
CarouselContent.displayName = 'CarouselContent';

const CarouselItem = React.forwardRef(({ className, ...props }, ref) => {
    const { orientation } = useCarousel();
    return (
        <div
            ref={ref}
            role="group"
            aria-roledescription="slide"
            className={cn('min-w-0 shrink-0 grow-0 basis-full', orientation === 'horizontal' ? 'pr-4' : 'pb-4', className)}
            {...props}
        />
    );
});
CarouselItem.displayName = 'CarouselItem';

const CarouselPrevious = React.forwardRef(({ className, variant = 'outline', size = 'icon', ...props }, ref) => {
    const { orientation, scrollPrev, canScrollPrev } = useCarousel();
    return (
        <Button ref={ref} variant={variant} size={size} className={cn('absolute h-8 w-8 rounded-full', orientation === 'horizontal' ? '-left-12 top-1/2 -translate-y-1/2' : '-top-12 left-1/2 -translate-x-1/2 rotate-90', className)} disabled={!canScrollPrev} onClick={scrollPrev} {...props}>
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Previous slide</span>
        </Button>
    );
});
CarouselPrevious.displayName = 'CarouselPrevious';

const CarouselNext = React.forwardRef(({ className, variant = 'outline', size = 'icon', ...props }, ref) => {
    const { orientation, scrollNext, canScrollNext } = useCarousel();
    return (
        <Button ref={ref} variant={variant} size={size} className={cn('absolute h-8 w-8 rounded-full', orientation === 'horizontal' ? '-right-12 top-1/2 -translate-y-1/2' : '-bottom-12 left-1/2 -translate-x-1/2 rotate-90', className)} disabled={!canScrollNext} onClick={scrollNext} {...props}>
            <ArrowRight className="h-4 w-4" />
            <span className="sr-only">Next slide</span>
        </Button>
    );
});
CarouselNext.displayName = 'CarouselNext';

export { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext };
