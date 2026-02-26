import * as csstree from "css-tree";

const BLOCKED_AT_RULES = new Set(["import", "charset", "namespace"]);
const BLOCKED_PROPERTIES = new Set(["behavior", "-moz-binding"]);

const UNSAFE_VALUE_PATTERNS = [
  /expression\s*\(/i,
  /url\(\s*(['"])?\s*javascript:/i,
  /url\(\s*(['"])?\s*data\s*:\s*text\/html/i,
];

export function sanitizeCustomCss(input: string) {
  const rawCss = input.trim();

  if (!rawCss) {
    return "";
  }

  let stylesheet: csstree.CssNode;

  try {
    stylesheet = csstree.parse(rawCss, { context: "stylesheet" });
  } catch {
    return "";
  }

  csstree.walk(
    stylesheet,
    (
      node: csstree.CssNode,
      item: csstree.ListItem<csstree.CssNode> | null,
      list: csstree.List<csstree.CssNode>,
    ) => {
      if (!item || !list) {
        return;
      }

      if (node.type === "Atrule") {
        const name = node.name.toLowerCase();
        if (BLOCKED_AT_RULES.has(name)) {
          list.remove(item);
          return;
        }

        if (!node.block) {
          list.remove(item);
        }

        return;
      }

      if (node.type !== "Declaration") {
        return;
      }

      const property = node.property.toLowerCase();
      if (BLOCKED_PROPERTIES.has(property)) {
        list.remove(item);
        return;
      }

      const value = csstree.generate(node.value);
      const hasUnsafeValue = UNSAFE_VALUE_PATTERNS.some((pattern) =>
        pattern.test(value),
      );

      if (hasUnsafeValue) {
        list.remove(item);
      }
    },
  );

  return csstree.generate(stylesheet).trim();
}
