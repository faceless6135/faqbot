const PREFIX = ".bot";

export function parsePrefixedQuery(text) {
  const trimmed = (text || "").trim();
  if (!trimmed.toLowerCase().startsWith(PREFIX)) return null;

  const query = trimmed.slice(PREFIX.length).trim();
  return query;
}

export function findFaqAnswer(faqs, rawText) {
  const query = parsePrefixedQuery(rawText);
  if (query === null) return null; // Not a .bot command

  const normalized = query.toLowerCase();

  const match = faqs.find(
    (entry) =>
      Array.isArray(entry.keywords) &&
      entry.keywords.some((kw) => normalized.includes(String(kw).toLowerCase()))
  );

  if (match) {
    return {
      id: match.id,
      tag: match.tag || "FAQ",
      answer: match.answer,
      links: Array.isArray(match.links) ? match.links : [],
    };
  }

  const fallback = faqs.find((entry) => entry.id === "fallback");
  if (!fallback) return null;

  return {
    id: "fallback",
    tag: fallback.tag || "FAQ",
    answer: fallback.answer,
    links: [],
  };
}

