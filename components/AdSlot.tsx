/**
 * Reserved ad space.
 *
 * Renders nothing until an ad network is configured. Set
 * NEXT_PUBLIC_AD_NETWORK (for example "adsense") and NEXT_PUBLIC_AD_CLIENT at
 * build time, then load the network script in app/layout.tsx and replace the
 * placeholder div below with the network's unit tag. Slots are labelled so the
 * layout does not shift when real ads arrive.
 */
type AdSlotProps = {
  placement: "top" | "in-content" | "sidebar";
};

const SIZES: Record<AdSlotProps["placement"], string> = {
  top: "min-h-[90px]",
  "in-content": "min-h-[250px]",
  sidebar: "min-h-[600px]",
};

export function AdSlot({ placement }: AdSlotProps) {
  const network = process.env.NEXT_PUBLIC_AD_NETWORK;
  if (!network) return null;

  return (
    <aside
      aria-label="Advertisement"
      data-ad-network={network}
      data-ad-placement={placement}
      className={`flex w-full items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 text-xs text-neutral-400 ${SIZES[placement]} ${
        placement === "sidebar" ? "hidden lg:flex" : ""
      }`}
    >
      Ad space
    </aside>
  );
}
