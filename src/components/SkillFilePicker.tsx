"use client";

type SkillFilePickerProps = {
  skillFileName: string | null;
  onSkillFileChange: (file: File | null) => void;
  inputKey: number;
};

export function SkillFilePicker({
  skillFileName,
  onSkillFileChange,
  inputKey,
}: SkillFilePickerProps) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
        Code Review Skill (.md){" "}
        <span className="font-normal text-zinc-500 dark:text-zinc-400">
          (optional)
        </span>
      </h2>
      <input
        key={inputKey}
        type="file"
        accept=".md,text/markdown"
        className="block w-full cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-emerald-700 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:file:bg-emerald-600"
        onChange={(e) => {
          const f = e.target.files?.item(0) ?? null;
          onSkillFileChange(f);
        }}
      />
      <p className="text-xs text-zinc-600 dark:text-zinc-400">
        {skillFileName ? (
          <>
            Selected:{" "}
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {skillFileName}
            </span>
          </>
        ) : (
          "No skill file selected. Content is used as the system prompt."
        )}
      </p>
    </div>
  );
}
