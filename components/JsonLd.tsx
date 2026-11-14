type Props = {
  id: string;
  data: unknown;
};

/**
 * Renders a <script type="application/ld+json"> tag directly in the server-rendered
 * HTML. next/script's afterInteractive strategy injects client-side post-hydration,
 * which non-JS crawlers (and some rich-result checks) never see — a plain tag ships
 * in the initial response instead.
 */
export default function JsonLd({ id, data }: Props) {
  return (
    <script
      id={id}
      type="application/ld+json"
      // JSON.stringify never emits "</", so this can't break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
