/** Paths in the read-only file system. All are relative to home: "about.md", "projects/x.md". */
import type { Site } from "./site";

/** Where a command runs: "" is home, "projects" the only folder. */
export type Place = { site: Site; cwd: string };

/** The path from home, or null when it leaves home. */
export function resolvePath(cwd: string, path: string): string | null {
  const fromHome = path.replace(/^(~|\/home\/gray)(?=\/|$)/, "");
  if (path.startsWith("/") && fromHome === path) return null;
  const parts = fromHome === path ? cwd.split("/").filter(Boolean) : [];
  for (const part of fromHome.split("/")) {
    if (!part || part === ".") continue;
    if (part !== "..") parts.push(part);
    else if (parts.pop() === undefined) return null;
  }
  return parts.join("/");
}

export function isDir(site: Site, path: string): boolean {
  return path === "" || Object.keys(site.files).some((f) => f.startsWith(`${path}/`));
}

/** Names directly inside a folder. Folders end in "/". */
export function listDir(site: Site, dir: string): string[] {
  const prefix = dir ? `${dir}/` : "";
  const names = Object.keys(site.files)
    .filter((f) => f.startsWith(prefix))
    .map((f) => f.slice(prefix.length).replace(/\/.*/, "/"));
  return [...new Set(names)].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
}

/** Finds a file, forgiving case, a leading dot and a wrong or missing extension. */
export function findFile({ site, cwd }: Place, path: string): string | undefined {
  const target = resolvePath(cwd, path)?.toLowerCase().replace(/^\./, "");
  if (!target) return undefined;
  const files = Object.keys(site.files);
  const stem = (f: string) => f.toLowerCase().replace(/\.\w+$/, "");
  return (
    files.find((f) => f.toLowerCase() === target) ?? files.find((f) => stem(f) === stem(target))
  );
}
