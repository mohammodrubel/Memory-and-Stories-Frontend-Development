/* @vitest-environment jsdom */
// Regression test for: opening the native file picker from an <ImageUpload>
// inside a Radix Dialog must not close the dialog. On some Linux/Chromium
// setups, closing the native file dialog fires a pointerdown event whose
// target sits outside the Dialog's content, which Radix's DismissableLayer
// reads as an "outside click" and uses to close the dialog — dropping the
// file selection before React ever sees it. lib/fileDialogGuard.ts plus the
// onPointerDownOutside/onFocusOutside guards in components/ui/dialog.tsx fix
// this; this test exercises the real Radix dismiss-layer code path (not a
// mock) to prove it.
import { describe, it, expect, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ImageUpload } from "@/components/form/ImageUpload";
import { baseApi } from "@/app/redux/api/baseApi";

const makeStore = () =>
  configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: () => ({ token: null }),
    },
    middleware: (gdm) => gdm().concat(baseApi.middleware),
  });

function Harness({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  return (
    <Provider store={makeStore()}>
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <ImageUpload value="" onChange={() => {}} />
        </DialogContent>
      </Dialog>
    </Provider>
  );
}

// Radix's DismissableLayer defers attaching its document-level pointerdown
// listener by one tick (so the click that opens the dialog isn't itself
// treated as an outside click) — wait that out before simulating anything.
const waitForDismissLayerToArm = () => act(() => new Promise((r) => setTimeout(r, 10)));

const dispatchOutsidePointerDown = () =>
  act(() => {
    document.body.dispatchEvent(
      new Event("pointerdown", { bubbles: true, cancelable: true })
    );
  });

describe("Dialog + ImageUpload file picker interaction", () => {
  it("sanity check: an outside pointerdown does close the dialog when no file picker was opened", async () => {
    const onOpenChange = vi.fn();
    render(<Harness onOpenChange={onOpenChange} />);
    await waitForDismissLayerToArm();

    dispatchOutsidePointerDown();

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("does not close the dialog when a native file picker was just opened from inside it", async () => {
    const onOpenChange = vi.fn();
    render(<Harness onOpenChange={onOpenChange} />);
    await waitForDismissLayerToArm();

    // Opens the hidden <input type="file"> via the same path ImageUpload's
    // dropzone uses, which marks the file-picker guard active.
    act(() => {
      screen.getByRole("button", { name: /upload image/i }).click();
    });

    // Simulates the browser's own stray outside-pointerdown when the native
    // file dialog closes, before the input's change event ever fires.
    dispatchOutsidePointerDown();

    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });
});
