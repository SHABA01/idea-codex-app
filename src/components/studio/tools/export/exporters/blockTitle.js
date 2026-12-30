// Tool blocks have a title; chat messages only have a role.
export function blockTitle(block) {
  return block.title || (block.role === "user" ? "You" : "IdeaCodex");
}
