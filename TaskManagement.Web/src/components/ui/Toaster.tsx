import { Toaster } from "sonner";

export function AppToaster() {
  return (
    <Toaster
      theme="dark"
      position="top-center"
      dir="rtl"
      closeButton
      toastOptions={{
        style: {
          background: "#10131a",
          border: "1px solid #2c3242",
          color: "#f2f4f9",
          fontFamily: "inherit",
        },
      }}
    />
  );
}
