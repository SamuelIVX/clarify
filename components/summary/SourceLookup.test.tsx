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

it("only marks truncation when source context extends beyond 100 characters", () => {
    const phrase = "needle";
    const before = "x".repeat(100);
    const after = "y".repeat(100);
    const text = before + phrase + after;
    const { container, rerender } = render(<SourceLookup summary={phrase} source={text} />);
    const input = screen.getByRole("searchbox");
    expect(input).toHaveValue("");
    fireEvent.change(input, { target: { value: "  needle " } });
    expect(screen.getByRole("status")).toHaveTextContent("Showing up to three matching passages.");
    const passage = () => container.querySelector("blockquote")?.textContent;
    expect(passage()).toBe("Text offset 100" + text);
    rerender(<SourceLookup summary={phrase} source={"!" + text + "?"} />);
    expect(passage()).toBe("Text offset 101…" + text + "…");
    rerender(<SourceLookup summary={phrase} source={"a needle here"} />);
    expect(passage()).toBe("Text offset 2a needle here");
});
