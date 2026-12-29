# Clean-up

617 old files were deleted: notes, .bat files, one-time scripts, old database files and unused frontend parts, together with the npm packages only they used.

Everything is still in the git history. To see what was there, or to bring one file back:

```
git ls-tree -r --name-only 55d011a
git checkout 55d011a -- <file>
```

## Not in git, only on this computer

| What | Advice |
|---|---|
| `style_up_extracted/`, `style_up.zip` | Raw files of an older MySQL database (users, orders). **May hold data that exists nowhere else.** Keep, or move out of the project, until you are sure |
| `backendapipayment/`, `backendapipayment-method/` | Empty folders, can go |
| `node_modules/` in the main folder | Not used any more, can go |
| `frontend/lib/supplier-api-service.ts.bak` | Old copy, can go |

## Moved, not deleted

| From | To |
|---|---|
| `Attributions.md` | `docs/ATTRIBUTIONS.md` |
| `DATA_DICTIONARY`, `REPORT_DESIGNS`, `TECHNICAL_IMPLEMENTATION`, `SQL_IMPLEMENTATION`, `BUGS_AND_CHALLENGES`, `DEPLOYMENT` | `docs/report/` |

The texts in `docs/report/` belong to the original project report and describe the site as it was then. `REPORT_DESIGNS.md` shows a Gmail address in two example tables: replace it if it belongs to a real person.

## Keep for later

- `backend/database/add-product-variants.sql`: input for the product options in step 4. Do not run it, it refers to a column that does not exist.
- Endpoints the site does not use yet: `cart/*`, `wishlist/get`, `auth/verify-token`, `products/get-by-id`, `get-images`, `add-images`, `delete-image`, `set-primary-image`, `update-review`, `delete-review`, `suppliers/cleanup-pending`. They are protected and useful for later steps.
