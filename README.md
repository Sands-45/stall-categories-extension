# Stall Categories Extension

This extension provides category lookup, category details, and category create/update flows in Stall Flex.

## What It Supports
- Lookup list of categories from local source (`categories`).
- View category details.
- View products linked to a category.
- Create category.
- Update category.

## Lookup Actions
- `Create Category`
- `View Category`
- `View Linked Products`
- `Edit Category`

## Routes
- `/extensions/categories/view-category?id=<category_id>`
- `/extensions/categories/view-category?id=<category_id>&tab=products`
- `/extensions/categories/manage-category`
- `/extensions/categories/manage-category?id=<category_id>`

## Commands
```bash
bun install
bun run dev
bun run check
bun run build
```
