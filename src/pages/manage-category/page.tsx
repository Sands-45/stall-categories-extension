import React from "react";
import { categories, generate_offline_id, local_db } from "@use-stall/core";
import { useLiveQuery } from "dexie-react-hooks";
import type { RuntimeProps, UnifiedCategoryType } from "@use-stall/types";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";

const page_transition_variants = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 16 },
};

const build_metadata = () => {
  const now = new Date().toISOString();
  return {
    stall_offline_id: "",
    stall_offline_created_at: now,
    stall_offline_updated_at: now,
    stall_offline_deleted_at: "",
  };
};

const ManageCategoryPage = ({ stall }: RuntimeProps) => {
  const navigate = useNavigate();
  const [search_params] = useSearchParams();
  const category_id = search_params.get("id") ?? "";
  const is_edit_mode = category_id.length > 0;

  const existing_category = useLiveQuery(
    () => (is_edit_mode ? local_db.categories.get(category_id as never) : undefined),
    [category_id, is_edit_mode],
  ) as UnifiedCategoryType | undefined;

  const [name, set_name] = React.useState("");
  const [description, set_description] = React.useState("");
  const [thumbnail, set_thumbnail] = React.useState("");
  const [parent_id, set_parent_id] = React.useState("");
  const [saving, set_saving] = React.useState(false);
  const [error_message, set_error_message] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!existing_category) return;
    set_name(existing_category.name ?? "");
    set_description(existing_category.description ?? "");
    set_thumbnail(existing_category.thumbnail ?? "");
    set_parent_id(existing_category.parent_id ?? "");
  }, [existing_category]);

  const handle_submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const clean_name = name.trim();
    if (!clean_name) {
      set_error_message("Category name is required.");
      return;
    }

    set_saving(true);
    set_error_message(null);

    try {
      const now = new Date().toISOString();

      if (is_edit_mode && existing_category) {
        await categories.update({
          sdk: stall,
          id: existing_category.id,
          data: {
            name: clean_name,
            description: description.trim(),
            thumbnail: thumbnail.trim(),
            parent_id: parent_id.trim(),
            date: now,
          },
        });

        navigate(`/extensions/categories/view-category?id=${existing_category.id}`);
        return;
      }

      const id = generate_offline_id("categories");
      const payload: UnifiedCategoryType = {
        id,
        name: clean_name,
        description: description.trim(),
        thumbnail: thumbnail.trim(),
        metadata: build_metadata(),
        date: now,
        count: 0,
        parent_id: parent_id.trim(),
      };

      await categories.create({
        sdk: stall,
        data: payload,
      });

      navigate(`/extensions/categories/view-category?id=${id}`);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to save category";
      set_error_message(message);
    } finally {
      set_saving(false);
    }
  };

  return (
    <motion.div
      variants={page_transition_variants}
      initial="initial"
      animate="animate"
      exit="exit"
      key="manage-category"
      className="h-full w-full overflow-hidden overflow-y-auto p-5 flex justify-center"
    >
      <div className="w-full max-w-3xl min-h-full h-fit pb-6">
        <div className="sticky -top-5 z-10 backdrop-blur-sm py-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-9 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Back
          </button>
        </div>

        <section className="mt-3 rounded-xl border border-border bg-background p-4">
          <h1 className="text-lg font-semibold">
            {is_edit_mode ? "Update Category" : "Create Category"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Define category details used across your product catalog.
          </p>

          <form onSubmit={handle_submit} className="mt-4 grid gap-4">
            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">Name</span>
              <input
                value={name}
                onChange={(event) => set_name(event.target.value)}
                placeholder="Category name"
                className="h-10 rounded-md border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Description
              </span>
              <textarea
                value={description}
                onChange={(event) => set_description(event.target.value)}
                placeholder="Short description"
                className="min-h-24 rounded-md border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Thumbnail URL
              </span>
              <input
                value={thumbnail}
                onChange={(event) => set_thumbnail(event.target.value)}
                placeholder="https://..."
                className="h-10 rounded-md border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Parent Category ID
              </span>
              <input
                value={parent_id}
                onChange={(event) => set_parent_id(event.target.value)}
                placeholder="Optional parent id"
                className="h-10 rounded-md border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            {error_message && (
              <p className="text-sm text-destructive">{error_message}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-70"
            >
              {saving
                ? is_edit_mode
                  ? "Updating..."
                  : "Creating..."
                : is_edit_mode
                  ? "Update Category"
                  : "Create Category"}
            </button>
          </form>
        </section>
      </div>
    </motion.div>
  );
};

export default React.memo(ManageCategoryPage);
