import { readFileSync } from "node:fs";
import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / and all localized language hubs instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    for (const path of ["/", "/de", "/fr", "/ar", "/ur", "/fa", "/bn", "/ms", "/id", "/tr"]) {
      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId, `Route ${path} should match`).not.toBe(rootRouteId);
      expect(matches.at(-1)?.routeId, `Route ${path} should not hit splat`).not.toBe("/$");
    }
  });

  it("keeps src/routeTree.gen.ts free of duplicate route declarations", () => {
    const source = readFileSync("src/routeTree.gen.ts", "utf8");
    const constNames = [...source.matchAll(/^const (\w+)\s*=/gm)].map((m) => m[1]);
    const duplicates = constNames.filter((name, idx) => constNames.indexOf(name) !== idx);
    expect(duplicates).toEqual([]);
  });
});
