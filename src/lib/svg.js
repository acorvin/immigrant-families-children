import { create } from "d3-selection";

// Build an SVG element with d3 and attach it to a parent node.
export function el(name, attrs, parent) {
  const sel = create("svg:" + name);
  for (const k in attrs) sel.attr(k, attrs[k]);
  const node = sel.node();
  if (parent) parent.appendChild(node);
  return node;
}
