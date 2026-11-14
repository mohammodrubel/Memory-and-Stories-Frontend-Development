// Guards Radix Dialog from self-closing when a native OS file picker is opened
// from inside it. On Linux/Chromium, closing the native <input type="file">
// dialog fires a spurious pointerdown on the page, which Radix's Dialog
// DismissableLayer reads as an "outside click" and closes the dialog before
// the file input's change event ever fires.
let openCount = 0;

export function beginFilePick() {
  openCount++;
}

function endFilePickSoon() {
  // Defer past the synchronous outside-pointerdown check Radix runs when
  // focus returns to the window after the native dialog closes.
  setTimeout(() => {
    openCount = Math.max(0, openCount - 1);
  }, 0);
}

export function isFilePickOpen() {
  return openCount > 0;
}

/** Call instead of inputRef.current?.click() to open a file input safely inside a Dialog. */
export function clickFileInput(input: HTMLInputElement | null) {
  if (!input) return;
  beginFilePick();
  const onWindowFocus = () => {
    window.removeEventListener("focus", onWindowFocus);
    endFilePickSoon();
  };
  window.addEventListener("focus", onWindowFocus);
  input.click();
}
