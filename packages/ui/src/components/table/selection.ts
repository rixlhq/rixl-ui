/** Checkbox props for a page of selectable row IDs. Selections outside the page survive select-all. */
export function getTableSelection<Id>(visible: readonly Id[], selected: readonly Id[], onChange: (ids: Id[]) => void) {
  const checked = new Set(selected);
  const count = visible.filter((id) => checked.has(id)).length;
  function update(ids: readonly Id[], next: boolean) {
    const result = new Set(checked);
    for (const id of ids) {
      if (next) result.add(id);
      else result.delete(id);
    }
    onChange([...result]);
  }
  return {
    all: {
      checked: count > 0 && count === visible.length,
      indeterminate: count > 0 && count < visible.length,
      disabled: visible.length === 0,
      onCheckedChange: (next: boolean) => update(visible, next),
    },
    row: (id: Id) => ({
      checked: checked.has(id),
      onCheckedChange: (next: boolean) => update([id], next),
    }),
  };
}
