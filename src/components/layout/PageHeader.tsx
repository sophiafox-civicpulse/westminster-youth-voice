import { cn } from "@/lib/utils";

/**
 * Inner-page header: a navy field with an orange wedge entering from the
 * left, cut by a strong diagonal. The title sits in the wedge in ink.
 *
 * The uncovered navy shows a faint fragment of the ward grid. Pass `image`
 * to show a photograph there instead, cropped by the diagonal. Photos of
 * under-18s need written consent, including a parent or guardian where
 * required, and must never be captioned with a name, school or ward.
 */
export function PageHeader({
  title,
  subtitle,
  image,
}: {
  title: string;
  subtitle?: string;
  image?: { src: string; alt: string; width: number; height: number };
}) {
  return (
    <header className="on-navy relative overflow-hidden bg-navy">
      {image ? (
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          className="absolute inset-y-0 right-0 h-full w-[45%] object-cover md:w-1/2"
        />
      ) : (
        <div className="grid-fragment absolute inset-0" aria-hidden="true" />
      )}
      <div
        className={cn(
          "wedge relative flex min-h-[200px] w-[78%] items-center bg-orange sm:w-[70%] md:min-h-[280px] md:w-[55%]",
        )}
      >
        <div className="page-header-inner py-10 md:py-14">
          <h1 className="display page-title text-ink">{title}</h1>
          {subtitle && (
            <p className="mt-4 max-w-[36ch] text-base leading-snug text-ink md:text-lg">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
