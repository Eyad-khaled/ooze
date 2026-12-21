import type { ElementType } from "react";

type SplitWordsProps = {
  text: string;
  as?: ElementType;
  className?: string;
  id?: string;
};

/**
 * Splits a heading into masked words on the server, so the split markup is in the
 * HTML (no layout shift, no hydration work). `data-reveal="split"` lets MotionScope
 * raise each word into place; screen readers get the plain text.
 */
export const SplitWords = ({ text, as: Tag = "h2", className, id }: SplitWordsProps) => (
  <Tag className={className} id={id} data-reveal="split" aria-label={text}>
    {text.split(" ").map((word, index) => (
      <span key={index} aria-hidden="true">
        <span className="split-word">
          <span>{word}</span>
        </span>{" "}
      </span>
    ))}
  </Tag>
);
