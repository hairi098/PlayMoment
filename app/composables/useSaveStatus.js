// Status simpan editor: "" | "saving" | "saved" | "failed"
export const useSaveStatus = () => useState("editor-save-status", () => "");
