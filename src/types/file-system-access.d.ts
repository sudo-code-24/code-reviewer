/** File System Access API (Chromium). */
interface Window {
  showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle>;
}
