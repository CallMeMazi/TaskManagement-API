import { faNum } from "../../lib/utils";
import { Button } from "./Button";

export function Pager({
  page,
  totalPages,
  totalCount,
  onPage,
}: {
  page: number;
  totalPages: number;
  totalCount?: number;
  onPage: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
      <p className="text-[12px] text-faint">
        صفحه {faNum(page)} از {faNum(totalPages)}
        {totalCount !== undefined ? ` · ${faNum(totalCount)} مورد` : ""}
      </p>
      <div className="flex gap-2">
        <Button type="button" variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          قبلی
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPage(page + 1)}
        >
          بعدی
        </Button>
      </div>
    </div>
  );
}
