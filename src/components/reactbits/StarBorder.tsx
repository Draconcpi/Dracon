interface StarBorderProps {
  color?: string;
  /** CSS duration of one pass along the edge. */
  speed?: string;
}

/**
 * Adapted from React Bits "StarBorder": two points of light travel along the top and bottom edges.
 * Place inside a `relative overflow-hidden` element, under its content.
 */
export default function StarBorder({ color = '#f5d0fe', speed = '6s' }: StarBorderProps) {
  const background = `radial-gradient(circle, ${color}, transparent 10%)`;
  return (
    <span aria-hidden className="star-border-ring">
      <span className="star-border-bottom" style={{ background, animationDuration: speed }} />
      <span className="star-border-top" style={{ background, animationDuration: speed }} />
    </span>
  );
}
