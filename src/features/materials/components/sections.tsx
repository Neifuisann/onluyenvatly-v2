import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { headingSlug } from "../domain/materials";

export type Heading = { id: string; text: string };
type Parent = ReactElement<{ children?: ReactNode }>;

const isParent = (node: ReactNode): node is Parent => isValidElement(node);

const textOf = (node: ReactNode): string =>
  Children.toArray(node)
    .map((n) =>
      isParent(n) ? textOf(n.props.children) : typeof n === "string" ? n : "",
    )
    .join("");

/**
 * A theory page cut at its `##` headings, and the table of contents they
 * make. The MDX body is a plain function whose result is a fragment, so this
 * reads it on the server: no plugin and no script. Each part names a view
 * timeline, which is how the contents show where the reader is (study.css).
 */
export function theorySections(body: ReactNode): {
  headings: Heading[];
  content: ReactNode;
} {
  const headings: Heading[] = [];
  const parts: { heading: Heading | null; nodes: ReactNode[] }[] = [
    { heading: null, nodes: [] },
  ];
  const nodes = Children.toArray(isParent(body) ? body.props.children : body);
  for (const node of nodes) {
    if (isParent(node) && node.type === "h2") {
      const text = textOf(node.props.children).trim();
      const slug = headingSlug(text);
      const heading = {
        id: headings.some((h) => h.id === slug)
          ? `${slug}-${headings.length + 1}`
          : slug,
        text,
      };
      headings.push(heading);
      parts.push({
        heading,
        nodes: [
          <h2 key="heading" id={heading.id}>
            {node.props.children}
          </h2>,
        ],
      });
    } else parts.at(-1)?.nodes.push(node);
  }
  return {
    headings,
    content: parts.map(({ heading, nodes: inside }) => (
      <div
        key={heading?.id ?? "start"}
        className="theory-part"
        style={heading ? { viewTimelineName: `--${heading.id}` } : undefined}
      >
        {inside}
      </div>
    )),
  };
}
