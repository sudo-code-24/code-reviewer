import type { FileEntry } from "@/types/review";

export type FileTreeFile = {
  name: string;
  relativePath: string;
  isReviewable: boolean;
};

export type FileTreeDir = {
  /** Display name; empty string for the synthetic root. */
  name: string;
  /** Path prefix for this folder ("" for root). Used as stable id for expand/collapse. */
  dirPath: string;
  dirs: FileTreeDir[];
  files: FileTreeFile[];
};

type MutableDir = {
  name: string;
  dirPath: string;
  subdirs: Map<string, MutableDir>;
  files: FileTreeFile[];
};

/**
 * Builds a sorted directory tree from flat `webkitRelativePath` entries.
 */
export function buildFileTree(
  entries: FileEntry[],
  isReviewableFile: (path: string) => boolean
): FileTreeDir {
  const root: MutableDir = {
    name: "",
    dirPath: "",
    subdirs: new Map(),
    files: [],
  };

  for (const { relativePath } of entries) {
    const parts = relativePath.split("/").filter(Boolean);
    if (parts.length === 0) continue;
    insertPath(root, parts, relativePath, isReviewableFile);
  }

  function insertPath(
    node: MutableDir,
    parts: string[],
    fullPath: string,
    isReviewable: (path: string) => boolean
  ) {
    if (parts.length === 1) {
      const name = parts[0];
      node.files.push({
        name,
        relativePath: fullPath,
        isReviewable: isReviewable(fullPath),
      });
      return;
    }
    const [head, ...rest] = parts;
    const childPath = node.dirPath ? `${node.dirPath}/${head}` : head;
    let sub = node.subdirs.get(head);
    if (!sub) {
      sub = {
        name: head,
        dirPath: childPath,
        subdirs: new Map(),
        files: [],
      };
      node.subdirs.set(head, sub);
    }
    insertPath(sub, rest, fullPath, isReviewable);
  }

  function finalize(m: MutableDir): FileTreeDir {
    const dirs = [...m.subdirs.values()]
      .map(finalize)
      .sort((a, b) => a.name.localeCompare(b.name));
    const files = [...m.files].sort((a, b) => a.name.localeCompare(b.name));
    return {
      name: m.name,
      dirPath: m.dirPath,
      dirs,
      files,
    };
  }

  return finalize(root);
}

/** All folder paths under `tree` (excludes synthetic root `""`). */
export function collectDirPaths(tree: FileTreeDir): string[] {
  const out: string[] = [];
  function walk(d: FileTreeDir) {
    if (d.dirPath) out.push(d.dirPath);
    for (const c of d.dirs) walk(c);
  }
  walk(tree);
  return out;
}
