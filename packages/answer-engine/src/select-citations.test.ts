import { describe, expect, it } from "vitest";
import { selectChunksForCitation } from "./select-citations";

describe("selectChunksForCitation", () => {
  it("returns only the top chunk when the second is far weaker", () => {
    const selected = selectChunksForCitation([
      { id: "a", score: 0.9 },
      { id: "b", score: 0.4 },
      { id: "c", score: 0.3 },
    ]);
    expect(selected.map((c) => c.id)).toEqual(["a"]);
  });

  it("returns two chunks when scores are close", () => {
    const selected = selectChunksForCitation([
      { id: "a", score: 0.9 },
      { id: "b", score: 0.8 },
      { id: "c", score: 0.2 },
    ]);
    expect(selected.map((c) => c.id)).toEqual(["a", "b"]);
  });

  it("caps at max", () => {
    const selected = selectChunksForCitation(
      [
        { id: "a", score: 0.9 },
        { id: "b", score: 0.88 },
        { id: "c", score: 0.87 },
      ],
      { max: 2 }
    );
    expect(selected).toHaveLength(2);
  });
});
