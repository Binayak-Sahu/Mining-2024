import type { LawStop } from "@/lib/law";

/**
 * A stop's map labels (`tags`, plan §3), as written: chips that wrap. Kinds from the old app's signs: "solid" = the
 * stop's key label (unit tint and ink), "no" = a thing the law rules out (danger tint), "yes" = a thing it allows
 * (success tint), none = a plain label. With `onTap` the whole row is one button (it opens the node sheet).
 */
export function LawTags({ tags, onTap }: { tags: LawStop["tags"]; onTap?: () => void }) {
  const chips = (
    <span className="flex flex-wrap justify-center gap-2">
      {tags.map(([, , text, kind], k) => (
        <span key={k} className="law-tag t-label" data-kind={kind ?? "plain"} lang="en">
          {text}
        </span>
      ))}
    </span>
  );
  if (!onTap) return <div aria-label="Map labels">{chips}</div>;
  return (
    <button type="button" className="law-tag-btn w-full" onClick={onTap} aria-label={`Labels: ${tags.map((t) => t[2]).join("; ")}. Open the stop`}>
      {chips}
    </button>
  );
}
