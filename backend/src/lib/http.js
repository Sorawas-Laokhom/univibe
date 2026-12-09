const MAX_INT = 2_147_483_647;

export function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 && id <= MAX_INT ? id : null;
}