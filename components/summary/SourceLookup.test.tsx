import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import SourceLookup from "./SourceLookup";

it("bounds repeated passages and reports source offsets without interpreting markup", () => {
    const phrase = "<em>quote</em>";
    const source = ("a".repeat(110) + phrase + "b".repeat(110)).repeat(5);
    const { container } = render(<SourceLookup summary={phrase} source={source} />);
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "   " } });
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    fireEvent.change(input, { target: { value: phrase } });
    const passages = container.querySelectorAll("blockquote");
    expect(passages).toHaveLength(3);
    expect(passages[0]).toHaveTextContent("Text offset 110");
    expect(passages[0].querySelector("mark")?.textContent).toBe(phrase);
    expect(passages[0].querySelector("em")).toBeNull();
    expect(passages[0].textContent).not.toContain("a".repeat(101));
    expect(passages[0].textContent).not.toContain("b".repeat(101));
});
