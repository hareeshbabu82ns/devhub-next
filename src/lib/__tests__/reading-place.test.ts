import {
  bookOf,
  canResume,
  pathUp,
  resumableFrom,
  type Place,
  type PlaceNode,
} from "../reading-place";

const node = (id: string, type: string, ...parents: string[]) =>
  [id, { id, type, parents }] as [string, PlaceNode];

// Vishnu > epic > kaandam > sarga; the epic is also listed under its author
const nodes = new Map([
  node("sarga", "SARGA", "kaandam"),
  node("kaandam", "KAANDAM", "epic"),
  node("epic", "ITIHASAM", "author", "god"),
  node("author", "AUTHOR"),
  node("god", "GOD"),
]);

describe("pathUp", () => {
  it("leads from a chapter to what it is in, through any parent", () => {
    expect(pathUp(nodes, "sarga", "epic")).toEqual([
      "sarga",
      "kaandam",
      "epic",
    ]);
    expect(pathUp(nodes, "sarga", "god")).toEqual([
      "sarga",
      "kaandam",
      "epic",
      "god",
    ]);
    expect(pathUp(nodes, "sarga", "sarga")).toEqual(["sarga"]);
  });

  it("is empty when there is no way, also in a circle", () => {
    expect(pathUp(nodes, "epic", "sarga")).toEqual([]);
    const circle = new Map([
      node("a", "OTHERS", "b"),
      node("b", "OTHERS", "a"),
    ]);
    expect(pathUp(circle, "a", "c")).toEqual([]);
    expect(["a", "b"]).toContain(bookOf(circle, "a", "a"));
  });
});

describe("bookOf", () => {
  it("is the topmost text below a deity or author", () => {
    for (const opened of ["sarga", "kaandam", "epic", "god", "author"]) {
      expect(bookOf(nodes, opened, "sarga")).toBe("epic");
    }
  });

  it("is the text itself when it has no chapters", () => {
    const sthotram = new Map([
      node("s", "STHOTRAM", "god"),
      node("god", "GOD"),
    ]);
    expect(bookOf(sthotram, "s", "s")).toBe("s");
    expect(bookOf(sthotram, "god", "s")).toBe("s");
  });
});

describe("resumableFrom", () => {
  it("offers a deity only when it was opened itself", () => {
    expect(resumableFrom(nodes, "sarga")).toEqual(["sarga", "kaandam", "epic"]);
    expect(resumableFrom(nodes, "god")).toEqual([
      "sarga",
      "kaandam",
      "epic",
      "god",
    ]);
  });
});

describe("canResume", () => {
  const place = (change: Partial<Place>): Place => ({
    entityId: "epic",
    sectionId: "sarga",
    number: 5,
    count: 10,
    read: 25,
    total: 100,
    ...change,
  });

  it("goes on in the middle, and starts over at either end", () => {
    expect(canResume(place({}), "epic")).toBe(true);
    expect(canResume(place({ read: 1 }), "epic")).toBe(false);
    expect(canResume(place({ read: 100 }), "epic")).toBe(false);
  });

  it("looks at the chapter alone on the page of the chapter", () => {
    expect(canResume(place({}), "sarga")).toBe(true);
    expect(canResume(place({ number: 1 }), "sarga")).toBe(false);
    expect(canResume(place({ number: 10 }), "sarga")).toBe(false);
  });

  it("goes on in the book after a chapter that was read to its end", () => {
    const chapter = place({
      entityId: "sarga",
      number: 10,
      read: 10,
      total: 10,
    });
    expect(canResume(chapter, "sarga")).toBe(false);
    expect(canResume(chapter, "epic")).toBe(true);
  });
});
