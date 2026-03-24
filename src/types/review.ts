export type FileEntry = {
  file: File;
  relativePath: string;
};

/** One model response for a single reviewed file path. */
export type FileReviewResult = {
  path: string;
  output: string;
};

/** Active multi-file review step (shown while each file is sent to the model). */
export type ReviewProgress = {
  current: number;
  total: number;
  path: string;
};

export type FolderScanState =
  | { phase: "idle" }
  | {
      phase: "scanning";
      processed: number;
      /** Set when known (e.g. FileList.length). Omit for async directory walk. */
      total?: number;
    };
