import { forms } from "../../../shared/forms";

/** What the Tools button opens: the forms, and Export. */
export const tools = [
  ...forms,
  { id: "export", name: "Export", icon: "fa-solid fa-file-export", hint: "Download your chats and forms" }
];
