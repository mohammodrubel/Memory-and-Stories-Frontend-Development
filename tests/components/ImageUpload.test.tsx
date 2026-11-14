/* @vitest-environment jsdom */
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ImageUpload } from "@/components/form/ImageUpload";
import { baseApi } from "@/app/redux/api/baseApi";

// Provide a minimal store so the RTKQ hook inside ImageUpload doesn't crash.
const makeStore = () =>
  configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: () => ({ token: null }),
    },
    middleware: (gdm) => gdm().concat(baseApi.middleware),
  });

const renderWithStore = (ui: React.ReactElement) =>
  render(<Provider store={makeStore()}>{ui}</Provider>);

const makeFile = (name = "pic.png", type = "image/png", sizeBytes = 100) => {
  const file = new File([new Uint8Array(sizeBytes)], name, { type });
  return file;
};

describe("<ImageUpload />", () => {
  it("renders the empty state with helper text", () => {
    renderWithStore(<ImageUpload value="" onChange={vi.fn()} label="Image" />);
    expect(screen.getByText(/Click to upload/i)).toBeInTheDocument();
    expect(screen.getByText(/up to 10 MB/i)).toBeInTheDocument();
  });

  it("renders an existing image preview when value is set", () => {
    renderWithStore(<ImageUpload value="http://localhost/uploads/x.png" onChange={vi.fn()} />);
    const img = screen.getByAltText(/Preview/i) as HTMLImageElement;
    expect(img.src).toContain("/uploads/x.png");
  });

  it("rejects non-image mime types without calling onChange", async () => {
    const onChange = vi.fn();
    const uploadFn = vi.fn();
    renderWithStore(
      <ImageUpload value="" onChange={onChange} uploadFn={uploadFn as any} />
    );
    const input = screen.getByTestId("image-upload-input") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [makeFile("note.txt", "text/plain")] } });
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(onChange).not.toHaveBeenCalled();
    expect(uploadFn).not.toHaveBeenCalled();
  });

  it("rejects files larger than 10MB", async () => {
    const onChange = vi.fn();
    const uploadFn = vi.fn();
    renderWithStore(
      <ImageUpload value="" onChange={onChange} uploadFn={uploadFn as any} />
    );
    const input = screen.getByTestId("image-upload-input") as HTMLInputElement;
    fireEvent.change(input, {
      target: { files: [makeFile("big.png", "image/png", 11 * 1024 * 1024)] },
    });
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toMatch(/too large/i)
    );
    expect(uploadFn).not.toHaveBeenCalled();
  });

  it("calls uploadFn and onChange with the returned URL on successful upload", async () => {
    const onChange = vi.fn();
    const uploadFn = vi.fn().mockResolvedValue({
      data: { data: { url: "https://api.memoryandstories.com/uploads/pic-1.png" } },
    });
    renderWithStore(
      <ImageUpload value="" onChange={onChange} uploadFn={uploadFn as any} />
    );
    const input = screen.getByTestId("image-upload-input") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [makeFile()] } });
    await waitFor(() => expect(uploadFn).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith("https://api.memoryandstories.com/uploads/pic-1.png")
    );
  });

  it("shows a short label instead of the raw string for a long value (e.g. a legacy base64 data URI)", () => {
    const longValue = `data:image/png;base64,${"A".repeat(5000)}`;
    renderWithStore(<ImageUpload value={longValue} onChange={vi.fn()} />);
    // The visible text node must never be the full 5000+ char string — that's
    // one unbroken token that can force the row wider than its container.
    const row = screen.getByTitle(longValue);
    expect(row.textContent!.length).toBeLessThan(100);
  });

  it("clears the value when Remove is clicked", () => {
    const onChange = vi.fn();
    renderWithStore(
      <ImageUpload value="http://localhost/uploads/x.png" onChange={onChange} />
    );
    fireEvent.click(screen.getByRole("button", { name: /remove image/i }));
    expect(onChange).toHaveBeenCalledWith("");
  });
});
