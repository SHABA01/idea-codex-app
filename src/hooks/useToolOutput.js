import { useEffect } from "react";
import { formatToolContent } from "../components/studio/tools/common/formatToolContent";

const hasText = (data) =>
  Object.values(data).some((v) => typeof v === "string" && v.trim());

/**
 * useToolOutput
 *
 * Reports a tool's current output to the Studio, so that the flyout's
 * "Insert into Canvas" button knows what to insert and when it can.
 *
 * `missing` names what the user still has to fill in. Without it, the tool is
 * ready as soon as any field has text.
 *
 * `data` must keep the same identity between renders unless it changed
 * (state, or a useMemo result).
 */
export function useToolOutput({
  schema,
  data,
  missing = hasText(data) ? [] : ["at least one field"],
  onDraftChange,
  onReadyChange
}) {
  const { id, title } = schema;
  const hint = missing.length ? `Fill in ${missing.join(", ")}` : "";

  useEffect(() => {
    onDraftChange?.({
      tool: id,
      title,
      content: formatToolContent(data),
      data
    });
  }, [id, title, data, onDraftChange]);

  useEffect(() => {
    onReadyChange?.(!hint, hint);
  }, [hint, onReadyChange]);
}
