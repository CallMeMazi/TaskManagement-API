import type { Meta } from "../../lib/labels";
import { Badge } from "./Badge";

export function MetaBadge({ meta }: { meta: Meta }) {
  return (
    <Badge className={meta.badge} dot>
      {meta.label}
    </Badge>
  );
}
