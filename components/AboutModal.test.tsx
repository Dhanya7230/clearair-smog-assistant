import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AboutModal } from "./AboutModal";

describe("AboutModal Component", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(<AboutModal isOpen={false} onClose={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders scientific basis sections when open", () => {
    render(<AboutModal isOpen={true} onClose={vi.fn()} />);

    expect(
      screen.getByText("Scientific Basis & Epidemiological Standards")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/1\. Berkeley Earth PM2\.5 Cigarette Equivalence Rule/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/3\. Corsi-Rosenthal Box Filtration Dynamics/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/4\. WHO 2021 Global Air Quality Guidelines/i)
    ).toBeInTheDocument();
  });

  it("invokes onClose when clicking close button", () => {
    const handleClose = vi.fn();
    render(<AboutModal isOpen={true} onClose={handleClose} />);

    const closeBtn = screen.getByLabelText("Close modal");
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
