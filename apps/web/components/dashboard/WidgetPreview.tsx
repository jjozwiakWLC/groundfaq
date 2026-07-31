"use client";

export function WidgetPreview({
  displayName,
  headerSubtitle,
  brandColor,
  logoUrl,
  widgetPosition,
}: {
  displayName: string;
  headerSubtitle: string;
  brandColor: string;
  logoUrl: string;
  widgetPosition: string;
}) {
  const initial = (displayName || "G").trim().charAt(0).toUpperCase();
  const isLeft = widgetPosition === "bottom-left";

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-100 p-4">
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-500">Preview</p>
      <div className="relative h-64 overflow-hidden rounded-lg bg-white shadow-inner">
        <div
          className={`absolute bottom-3 flex flex-col gap-2 ${isLeft ? "left-3 items-start" : "right-3 items-end"}`}
        >
          <div className="w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            <div
              className="flex items-center gap-2 px-3 py-2 text-white"
              style={{ background: brandColor || "#0F766E" }}
            >
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt="" className="h-7 w-7 rounded-full object-cover" />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                  {initial}
                </span>
              )}
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{displayName || "GroundFAQ"}</div>
                {headerSubtitle ? (
                  <div className="truncate text-[10px] text-white/80">{headerSubtitle}</div>
                ) : null}
              </div>
            </div>
            <div className="px-3 py-4 text-xs text-slate-500">Widget preview</div>
          </div>
          <button
            type="button"
            className="h-10 w-10 rounded-full shadow-md"
            style={{ background: brandColor || "#0F766E" }}
            aria-hidden
          />
        </div>
      </div>
    </div>
  );
}
