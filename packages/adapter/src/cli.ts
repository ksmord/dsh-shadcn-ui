#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { listThemes, toDshTheme } from "./index.ts";

interface Args {
  base: string;
  accent: string | null;
  all: boolean;
  pretty: boolean;
  list: boolean;
  out: string | null;
}

function parseArgs(argv: string[]): Args {
  const args: Args = {
    base: "neutral",
    accent: null,
    all: false,
    pretty: false,
    list: false,
    out: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--base") args.base = argv[++i];
    else if (a.startsWith("--base=")) args.base = a.slice("--base=".length);
    else if (a === "--accent") args.accent = argv[++i];
    else if (a.startsWith("--accent=")) args.accent = a.slice("--accent=".length);
    else if (a === "--all") args.all = true;
    else if (a === "--pretty") args.pretty = true;
    else if (a === "--list") args.list = true;
    else if (a === "--out") args.out = argv[++i];
    else if (a.startsWith("--out=")) args.out = a.slice("--out=".length);
    else if (a === "--help" || a === "-h") {
      console.log(
        [
          "Usage: tsx src/cli.ts [--base <name>] [--accent <name>] [--all] [--pretty] [--out <file>]",
          "       tsx src/cli.ts --list",
          "",
          "  --base     base theme (neutral|stone|zinc|mauve|olive|mist|taupe), default neutral",
          "  --accent   accent theme (blue|red|...), omit or 'neutral' for base only",
          "  --all      output the complete 48-color dsh theme JSON (default behavior)",
          "  --pretty   pretty-print JSON",
          "  --out      write JSON output to a file instead of stdout",
          "  --list     list available base and accent themes",
        ].join("\n"),
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return args;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  let payload: unknown;
  if (args.list) {
    const { bases, accents } = await listThemes();
    payload = { bases, accents, counts: { bases: bases.length, accents: accents.length } };
  } else {
    if (!args.base) throw new Error("--base requires a theme name");
    payload = await toDshTheme(args.base, args.accent);
  }
  const json = JSON.stringify(payload, null, args.pretty ? 2 : 0) + "\n";
  if (args.out) {
    const outPath = path.resolve(process.cwd(), args.out);
    mkdirSync(path.dirname(outPath), { recursive: true });
    writeFileSync(outPath, json, "utf8");
    console.error(`wrote ${outPath} (${Buffer.byteLength(json, "utf8")} bytes)`);
  } else {
    process.stdout.write(json);
  }
}

main().catch((err) => {
  console.error(`adapter cli error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
