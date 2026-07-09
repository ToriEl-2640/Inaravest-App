// Re-export formatNaira for backwards compatibility.
// The editToken/localStorage registry tracking has been removed in favour of
// Clerk-based authentication — see src/lib/format-naira.ts for the utility.
export { formatNaira } from "@/lib/format-naira";
