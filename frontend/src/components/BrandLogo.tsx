import logoUrl from '../assets/brand/logo.jpg';

/**
 * Official SHIELD-X logo — single centralized asset.
 *
 * TO REPLACE THE LOGO IN FUTURE: overwrite `src/assets/brand/logo.jpg`
 * (and `public/favicon.jpg` for the browser-tab icon). Every header, sidebar,
 * auth page, footer and report header renders through this component, so one
 * file swap updates the whole application. Do not import the logo file
 * anywhere else.
 *
 * The supplied official logo is a circular emblem on a white background
 * (JPEG, no transparency), so it is displayed as a circular badge
 * (rounded-full + object-cover + ring) — proportions are preserved, the
 * artwork itself is never distorted, recolored or recreated. At small sizes
 * the emblem's internal text is not legible, so the SHIELD-X wordmark is
 * paired beside it unless `compact` is set.
 */
export function BrandLogo({ compact = false, size = 40 }: { compact?: boolean; size?: number }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span style={{ width: size, height: size }}
        className="block shrink-0 overflow-hidden rounded-full ring-1 ring-[#2B3D5C]">
        <img src={logoUrl} alt="SHIELD-X logo" width={size} height={size}
          className="h-full w-full scale-[1.14] object-cover" />
      </span>
      {!compact && (
        <span className="min-w-0 leading-tight">
          <span className="block text-[15px] font-extrabold tracking-[0.14em] whitespace-nowrap text-[#F1F5F9]">
            SHIELD<span className="text-[#22D3EE]">-X</span>
          </span>
          <span className="hidden text-[10px] font-medium tracking-[0.18em] whitespace-nowrap text-[#94A3B8] uppercase min-[480px]:block">
            Scan · Understand · Secure
          </span>
        </span>
      )}
    </span>
  );
}
