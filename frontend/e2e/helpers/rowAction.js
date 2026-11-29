/** DataTable rows keep their actions behind one "⋯" button: open it, then pick the action. */
export async function rowAction(page, rowLabel, action) {
  await page.getByRole('button', { name: `Actions for ${rowLabel}` }).click()
  await page.getByRole('menuitem', { name: action }).click()
}
