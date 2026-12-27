#!/usr/bin/env node
/**
 * Writes the image prompt guides in docs/, each as Markdown and JSON, in two
 * styles: colourful, and mostly gold with one accent colour.
 *   visvarupa-god-image-prompts[-gold-accent]       from gods.mjs
 *   visvarupa-symbol-image-prompts[-gold-accent]    from symbols.mjs
 *   visvarupa-app-image-prompts[-gold-accent]       from app.mjs (the logo and the app's own pictures)
 *
 * Usage: node scripts/image-prompts/build.mjs
 * Changes made by hand in those twelve files are lost on the next run.
 */
import { writeApp } from "./app-set.mjs";
import { writeGods } from "./god-set.mjs";
import { writeSymbols } from "./symbol-set.mjs";

await writeGods();
await writeSymbols();
await writeApp();
