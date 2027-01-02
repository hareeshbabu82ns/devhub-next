import { createSansPlayStore } from "../sans-play-store";
import { TransliterationScheme } from "@/types/sanscript";
import { buildItemResults } from "../results";

// the package is ESM only, which Jest cannot load here
jest.mock("nanoid/non-secure", () => {
  let n = 0;
  return { nanoid: () => `id-${n++}` };
});

// the store takes the defaults of its tools from their components; none of
// what those need to render matters here
jest.mock("@/hooks/use-config", () => ({}));
jest.mock("@/hooks/use-sanskrit-utils", () => ({}));
jest.mock("@/app/(app)/dictionary/lookup-actions", () => ({}));

const setup = () => {
  const store = createSansPlayStore();
  const id = store.getState().addTypedNode("splitter", {})!;
  return { store, id, state: () => store.getState() };
};

const replace = (store: ReturnType<typeof createSansPlayStore>, id: string, text: string) => {
  const node = store.getState().nodes.find((n) => n.id === id)!;
  store.getState().onNodesChange([
    { type: "replace", id, item: { ...node, data: { ...node.data, text } } },
  ]);
};

describe("undo", () => {
  it("takes back typing as one step and brings it back", () => {
    const { store, id, state } = setup();
    replace(store, id, "r");
    replace(store, id, "rā");
    replace(store, id, "rāma");
    state().undo();
    expect(state().nodes[0].data.text).toBe("");
    state().redo();
    expect(state().nodes[0].data.text).toBe("rāma");
    state().undo();
    state().undo();
    expect(state().nodes).toEqual([]);
    state().undo();
    expect(state().past).toEqual([]);
  });

  it("does not count text arriving over a connection", () => {
    const { id, state } = setup();
    const steps = state().past.length;
    state().feedText(id, "రామః");
    expect(state().past).toHaveLength(steps);
    expect(state().nodes[0].data).toMatchObject({
      text: "రామః",
      schemeFrom: "TELUGU",
    });
  });

  it("takes one drag of several nodes as one step", () => {
    const { store, id, state } = setup();
    const other = state().addTypedNode("meter", {})!;
    const steps = state().past.length;
    const move = (x: number, dragging: boolean) =>
      store.getState().onNodesChange(
        [id, other].map((nodeId) => ({
          type: "position" as const,
          id: nodeId,
          position: { x, y: 0 },
          dragging,
        })),
      );
    move(10, true);
    move(20, true);
    move(20, false);
    expect(state().past).toHaveLength(steps + 1);
    move(30, true);
    move(30, false);
    expect(state().past).toHaveLength(steps + 2);
  });
});

describe("results", () => {
  it("keep feeding the same tool after a new run", () => {
    const { id, state } = setup();
    state().setResults(id, buildItemResults(id, [{ label: "rāmaḥ" }]));
    const word = state().nodes.find((n) => n.type === "sansPlay")!;
    const dictionary = state().sendToTool(word.id, "dictionary")!;

    // what a tool does when it is run again
    state().removeChildNodes(id);
    expect(state().edges).toEqual([]);
    state().setResults(
      id,
      buildItemResults(id, [{ label: "sītā" }, { label: "rāmaḥ" }]),
    );
    const again = state().nodes.find((n) => n.data.label === "rāmaḥ")!;
    expect(again.id).not.toBe(word.id);
    expect(state().edges).toContainEqual(
      expect.objectContaining({
        source: again.id,
        target: dictionary,
        targetHandle: "text",
      }),
    );
  });

  it("run in order and can be undone together", async () => {
    const { store, id, state } = setup();
    replace(store, id, "rāmaḥ");
    const order: string[] = [];
    state().registerRunner(id, {
      run: () => {
        order.push(id);
        state().setResults(id, buildItemResults(id, [{ label: "rāmaḥ" }]));
      },
      loading: false,
    });
    const steps = state().past.length;
    await state().runAll();
    expect(order).toEqual([id]);
    expect(state().running).toBe(false);
    expect(state().past).toHaveLength(steps + 1);
  });
});

describe("addSetup", () => {
  it("feeds one text to every tool", () => {
    const store = createSansPlayStore();
    const ids = store
      .getState()
      .addSetup("रामः", [{ key: "splitter" }, { key: "meter" }]);
    const { nodes, edges } = store.getState();
    expect(ids).toHaveLength(3);
    expect(edges.map((e) => e.source)).toEqual([ids[0], ids[0]]);
    expect(nodes[1].data).toMatchObject({
      text: "रामः",
      schemeFrom: "DEVANAGARI",
    });
  });
});

describe("sendManyToTool", () => {
  it("feeds one tool with several words in the given order", () => {
    const { id, state } = setup();
    state().setResults(
      id,
      buildItemResults(
        id,
        [
          { label: "शान्तिम्", index: 1 },
          { label: "अचिरेण", index: 2 },
        ],
        TransliterationScheme.DEVANAGARI,
      ),
    );
    const [first, second] = state().nodes.filter((n) => n.type === "sansPlay");
    const joiner = state().sendManyToTool([first.id, second.id], "joiner")!;
    expect(state().nodes.find((n) => n.id === joiner)!.data).toMatchObject({
      text: "शान्तिम्,अचिरेण",
      schemeFrom: "DEVANAGARI",
      schemeTo: "DEVANAGARI",
    });
    expect(
      state()
        .edges.filter((e) => e.target === joiner)
        .map((e) => e.source),
    ).toEqual([first.id, second.id]);
    expect(state().sendManyToTool([], "joiner")).toBeUndefined();
  });
});
