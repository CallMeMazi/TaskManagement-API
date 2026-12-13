import { useEffect } from "react";

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | مدار`;
    return () => {
      document.title = "مدار | فضای کار تیمی";
    };
  }, [title]);
}
