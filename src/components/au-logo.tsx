import Image from 'next/image';
import { cn } from '@/lib/utils';

interface AuLogoProps {
  /** Pixel size for both width and height of the square badge. */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  decorative?: boolean;
}

const SIZE_CLASSES = {
  sm: 'size-8 rounded-lg p-1',
  md: 'size-9 rounded-lg p-1',
  lg: 'size-12 rounded-2xl p-1.5',
} as const;

const PIXEL_SIZES = {
  sm: 24,
  md: 28,
  lg: 36,
} as const;

/**
 * Official African Union emblem from `/public/AU logo.png`.
 *
 * Uses a subtle light surface backing so the green and gold crest remains
 * crisp and legible across light mode, dark mode, and frosted-glass surfaces.
 */
export function AuLogo({ size = 'md', className, decorative = true }: AuLogoProps) {
  const px = PIXEL_SIZES[size];
  return (
    <span
      aria-hidden={decorative || undefined}
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden bg-white/95 shadow-sm ring-1 ring-black/8 dark:ring-white/20',
        SIZE_CLASSES[size],
        className,
      )}
    >
      <Image
        src="/AU logo.png"
        alt={decorative ? '' : 'African Union'}
        width={px}
        height={px}
        className="size-full object-contain"
        priority
      />
    </span>
  );
}

