"use client";

/**
 * Select-all checkbox for the item-bank list — toggles every
 * name="item-ids" checkbox in the server-rendered table.
 */
export default function SelectAllCheckbox() {
  return (
    <input
      type="checkbox"
      aria-label="Select all on page"
      onClick={(e) => {
        const target = e.target as HTMLInputElement;
        document
          .querySelectorAll<HTMLInputElement>('input[name="item-ids"]')
          .forEach((b) => {
            b.checked = target.checked;
          });
      }}
    />
  );
}
