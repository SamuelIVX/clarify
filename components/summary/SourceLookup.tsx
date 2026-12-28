import { useState } from "react";

/** Compare a summary excerpt with extracted text without sending another request. */
export default function SourceLookup({ summary, source }: { summary: string; source: string }) {
    const [query, setQuery] = useState("");
    const phrase = query.trim();
    const inSummary = summary.includes(phrase);
    const offsets: number[] = [];
    if (phrase && inSummary) {
        let start = source.indexOf(phrase);
        while (start !== -1 && offsets.length < 3) {
            offsets.push(start);
            start = source.indexOf(phrase, start + phrase.length);
        }
    }

    return (
        <section className="rounded-lg border border-gray-200 bg-white p-6 text-gray-900">
            <h3 className="text-lg font-semibold">Check the source</h3>
            <p className="mt-1 text-sm text-gray-600">
                Search the full extracted text for an exact, case-sensitive phrase.
                Matches show wording only. The summary may use just part of the PDF.
            </p>
            <label className="mt-4 block font-medium">
                Phrase from the summary
                <input className="mt-1 block w-full rounded border border-gray-400 p-2"
                    type="search" maxLength={200} value={query}
                    onChange={event => setQuery(event.currentTarget.value)} />
            </label>
            <p className="mt-2 text-sm" role="status">
                {!phrase ? "" : !inSummary ? "Choose words from the current summary."
                    : offsets.length ? "Showing up to three matching passages."
                    : "No exact match in the extracted text."}
            </p>
            {offsets.map(start => (
                <blockquote key={start} className="mt-4 break-words border-l-4 border-pink-600 pl-4">
                    <p className="text-sm text-gray-600">Text offset {start}</p>
                    {start > 100 && "…"}{source.slice(Math.max(0, start - 100), start)}
                    <mark>{phrase}</mark>
                    {source.slice(start + phrase.length, start + phrase.length + 100)}
                    {source.length > start + phrase.length + 100 && "…"}
                </blockquote>
            ))}
        </section>
    );
}
