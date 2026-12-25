import type { Edge, Node } from "@xyflow/react";
import {
  cloneGraph,
  exportGraph,
  graphToMarkdown,
  importGraph,
  linksFromResults,
  paletteScore,
  relink,
  runLevels,
  subgraph,
  textPatch,
} from "../graph-tools";
import { buildItemResults } from "../results";

// the package is ESM only, which Jest cannot load here
jest.mock("nanoid/non-secure", () => {
  let n = 0;
  return { nanoid: () => `id-${n++}` };
});

const node = (id: string, type: string, data = {}): Node => ({
  id,
  type,
  position: { x: 0, y: 0 },
  data,
});
const edge = (source: string, target: string): Edge => ({
  id: `${source}-${target}`,
  source,
  target,
});

/** text → splitter → word → dictionary, and a meter on its own */
const graph = {
  nodes: [
    node("text", "textInput", { text: "rāmaḥ" }),
    node("dictionary", "dictionary", { text: "" }),
    node("splitter", "sandhiSplit", { text: "rāmaḥ" }),
    node("word", "sansPlay", { label: "rāmaḥ", kind: "word", ownerId: "splitter" }),
    node("meter", "meter", { text: "" }),
    node("note", "note", { text: "look here" }),
  ],
  edges: [
    edge("text", "splitter"),
    edge("splitter", "word"),
    edge("word", "dictionary"),
  ],
};

describe("runLevels", () => {
  it("runs what feeds a tool before the tool", () => {
    expect(runLevels(graph)).toEqual([["splitter", "meter"], ["dictionary"]]);
  });

  it("finds feeders behind a text node", () => {
    const nodes = [
      node("b", "meter"),
      node("between", "textInput"),
      node("a", "sandhiSplit"),
      node("r", "sansPlay", { ownerId: "a" }),
    ];
    const edges = [edge("a", "r"), edge("r", "between"), edge("between", "b")];
    expect(runLevels({ nodes, edges })).toEqual([["a"], ["b"]]);
  });

  it("does not hang on a circle", () => {
    const nodes = [
      node("a", "meter"),
      node("ra", "sansPlay", { ownerId: "a" }),
      node("b", "meter"),
      node("rb", "sansPlay", { ownerId: "b" }),
    ];
    const edges = [edge("ra", "b"), edge("rb", "a")];
    expect(runLevels({ nodes, edges })).toEqual([["a", "b"]]);
  });
});

describe("copies", () => {
  it("take the results of a tool along, under new ids", () => {
    const copy = cloneGraph(subgraph(new Set(["splitter"]), graph), {
      x: 10,
      y: 5,
    });
    expect(copy.nodes.map((n) => n.type)).toEqual(["sandhiSplit", "sansPlay"]);
    const [tool, result] = copy.nodes;
    expect(tool.id).not.toBe("splitter");
    expect(result.data.ownerId).toBe(tool.id);
    expect(tool.position).toEqual({ x: 10, y: 5 });
    expect(copy.edges).toHaveLength(1);
    expect(copy.edges[0]).toMatchObject({ source: tool.id, target: result.id });
  });

  it("leave a result copied alone without an owner", () => {
    const copy = cloneGraph(subgraph(new Set(["word"]), graph));
    expect(copy.nodes[0].data).toEqual({ label: "rāmaḥ", kind: "word" });
  });
});

describe("relink", () => {
  const links = linksFromResults("splitter", graph);
  const results = (labels: string[]) =>
    buildItemResults("splitter", labels.map((label) => ({ label }))).nodes;

  it("follows the word, wherever it is now", () => {
    const fresh = results(["sītā", "rāmaḥ"]);
    const [link] = relink(links, fresh, new Set(["dictionary"]));
    expect(link).toMatchObject({ source: fresh[1].id, target: "dictionary" });
  });

  it("falls back to the same place, and drops what has no end", () => {
    const fresh = results(["sītā"]);
    expect(relink(links, fresh, new Set(["dictionary"]))[0].source).toBe(
      fresh[0].id,
    );
    expect(relink(links, fresh, new Set())).toEqual([]);
    expect(relink(links, [], new Set(["dictionary"]))).toEqual([]);
  });
});

describe("textPatch", () => {
  it("sets the input script to the one the text is in", () => {
    expect(textPatch({ schemeFrom: "IAST" }, "రామః")).toEqual({
      text: "రామః",
      schemeFrom: "TELUGU",
    });
  });

  it("leaves it alone when the text does not tell", () => {
    expect(textPatch({ schemeFrom: "SLP1" }, "rAmaH")).toEqual({
      text: "rAmaH",
    });
    expect(textPatch({}, "రామః")).toEqual({ text: "రామః" });
  });
});

describe("files", () => {
  const types = ["textInput", "sansPlay", "sandhiSplit", "dictionary", "meter"];

  it("come back as they were, without unknown nodes and loose ends", () => {
    const back = importGraph(exportGraph(graph), types);
    expect(back.nodes.map((n) => n.id)).toEqual([
      "text",
      "dictionary",
      "splitter",
      "word",
      "meter",
    ]);
    expect(back.edges).toHaveLength(3);
    expect(importGraph(exportGraph(graph), ["textInput"]).edges).toEqual([]);
  });

  it("refuses other files", () => {
    expect(() => importGraph("nope", types)).toThrow("not a playground file");
    expect(() => importGraph("{}", types)).toThrow("not a playground file");
  });
});

describe("graphToMarkdown", () => {
  it("lists tools with results, and notes", () => {
    expect(graphToMarkdown(graph, () => "Sandhi Splitter")).toBe(
      "## Sandhi Splitter\n\nrāmaḥ\n\n- **rāmaḥ**\n\n> look here",
    );
  });
});

describe("paletteScore", () => {
  it("hides entries that only share letters with the search", () => {
    const meter = ["Heavy and light syllables of a verse"];
    expect(paletteScore("Meter", "Analyse", meter)).toBe(0);
    expect(paletteScore("Analyse a verse", "analyse")).toBe(1);
  });

  it("puts a title before a description", () => {
    const inTitle = paletteScore("Sandhi Joiner", "joiner");
    const described = paletteScore("Meter", "verse", ["Syllables of a verse"]);
    expect(inTitle).toBeGreaterThan(described);
    expect(described).toBeGreaterThan(0);
  });
});
