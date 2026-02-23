export function normalizeSearchTerm(searchTerm) {
  return searchTerm.trim().toLowerCase();
}

export function matchesTaskSearch(task, searchTerm) {
  const normalized = normalizeSearchTerm(searchTerm);
  if (!normalized) {
    return true;
  }

  return (
    task.title.toLowerCase().includes(normalized) ||
    task.description.toLowerCase().includes(normalized)
  );
}
