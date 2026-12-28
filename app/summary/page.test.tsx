/**
 * Summary page tests covering initial rendering, non-PDF validation, and
 * mood-selector display after selecting a valid PDF.
 */
import { afterEach, describe, it, expect, vi } from "vitest";
import { act, render, screen, fireEvent } from "@testing-library/react";
import SummaryPage from "./page";

describe("SummaryPage", () => {
    it("renders the upload area and title", () => {
        render(<SummaryPage />);
        expect(screen.getByRole("heading", { name: "AI Summary" })).toBeInTheDocument();
        expect(screen.getByText(/upload a pdf and get a concise ai-generated summary/i)).toBeInTheDocument();
        expect(screen.getByText("Click to upload a PDF")).toBeInTheDocument();
    });

    it("rejects a non-PDF file with an error message", () => {
        render(<SummaryPage />);

        const file = new File(["not a pdf"], "notes.txt", { type: "text/plain" });
        const input = screen.getByLabelText(/click to upload a pdf/i) as HTMLInputElement;
        fireEvent.change(input, { target: { files: [file] } });

        expect(screen.getByText("Please upload a PDF file")).toBeInTheDocument();
    });

    it("shows the mood selector once a valid PDF is selected", () => {
        render(<SummaryPage />);

        const file = new File(["%PDF-1.4 fake"], "notes.pdf", { type: "application/pdf" });
        const input = screen.getByLabelText(/click to upload a pdf/i) as HTMLInputElement;
        fireEvent.change(input, { target: { files: [file] } });

        expect(screen.getByText(/curious/i)).toBeInTheDocument();
    });
});

describe("Summary source lookup", () => {
    afterEach(() => vi.unstubAllGlobals());

    function upload(name: string) {
        const file = new File(["test"], name, { type: "application/pdf" });
        fireEvent.change(document.getElementById("pdf-upload-summary")!, { target: { files: [file] } });
    }

    it("shows only exact matches in bounded context and clears on reset", async () => {
        const source = "hidden start " + "x".repeat(500) + "<b>example</b> text example";
        const fetch = vi.fn()
            .mockResolvedValueOnce(Response.json({ text: source }))
            .mockResolvedValueOnce(Response.json({ summary: "An example with paraphrasing." }));
        vi.stubGlobal("fetch", fetch);
        render(<SummaryPage />);
        upload("first.pdf");
        fireEvent.click(screen.getByRole("button", { name: /generate summary/i }));
        const input = await screen.findByLabelText("Phrase from the summary");
        expect(document.querySelector("mark")).toBeNull();
        fireEvent.change(input, { target: { value: "example" } });
        expect(document.querySelectorAll("mark")).toHaveLength(2);
        expect(screen.queryByText(/hidden start/)).toBeNull();
        expect(document.querySelector("blockquote b")).toBeNull();
        fireEvent.change(input, { target: { value: "paraphrasing" } });
        expect(screen.getByText(/no exact match/i)).toBeInTheDocument();
        fireEvent.change(input, { target: { value: "hidden start" } });
        expect(screen.getByText(/choose words from/i)).toBeInTheDocument();
        expect(fetch).toHaveBeenCalledTimes(2);
        fireEvent.click(screen.getByText("Summarize Another PDF"));
        expect(screen.queryByLabelText("Phrase from the summary")).toBeNull();
    });

    it("ignores an extraction that finishes after file replacement", async () => {
        let finish!: (response: Response) => void;
        const fetch = vi.fn(() => new Promise<Response>(resolve => { finish = resolve; }));
        vi.stubGlobal("fetch", fetch);
        render(<SummaryPage />);
        upload("first.pdf");
        fireEvent.click(screen.getByRole("button", { name: /generate summary/i }));
        upload("second.pdf");
        await act(async () => finish(Response.json({ text: "previous file" })));
        expect(fetch).toHaveBeenCalledTimes(1);
        expect(screen.getByText("second.pdf")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /generate summary/i })).toBeEnabled();
    });
});
