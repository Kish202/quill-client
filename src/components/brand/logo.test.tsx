import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { QuillLogo } from "./logo";

describe("QuillLogo", () => {
  it("renders the wordmark by default", () => {
    render(<QuillLogo />);
    expect(screen.getByText("Quill")).toBeInTheDocument();
  });

  it("renders only the mark when wordmark is disabled", () => {
    const { container } = render(<QuillLogo wordmark={false} />);
    expect(screen.queryByText("Quill")).toBeNull();
    expect(container.querySelector("svg")).toBeTruthy();
  });
});
