/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ExtensionLookupGroup } from "@use-stall/types";

const to_page_path = (path: string, item: any) => {
  if (!item?.id) return path;
  return `${path}?id=${item.id}`;
};

export const LOOK_UP: ExtensionLookupGroup[] = [
  {
    id: "categories",
    title: "Categories",
    description: "A list of all your categories",
    data_origin: "local",
    source: "categories",
    filters: [],
    sorting: {
      key: "name",
      order: "asc",
    },
    keys: {
      id: "id",
      image: "thumbnail",
      fallback: "./assets/icon.png",
      title: { value: "{{name}}", format: "string" },
      description: {
        value: "{{description}}",
        format: "string",
      },
      right: {
        value: "{{count}} items",
        format: "none",
        className: "text-xs",
      },
    },
    actions: [
      {
        id: "create-category",
        label: "Create Category",
        close_on_complete: true,
        reopen_on_return: true,
        always_show: true,
        run: ({ helpers }) => {
          helpers.navigate("/extensions/categories/manage-category");
        },
      },
      {
        id: "view-category",
        label: "View Category",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item) return;
          helpers.navigate(to_page_path("/extensions/categories/view-category", item));
        },
      },
      {
        id: "view-category-products",
        label: "View Linked Products",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item) return;
          helpers.navigate(
            `${to_page_path("/extensions/categories/view-category", item)}&tab=products`,
          );
        },
      },
      {
        id: "edit-category",
        label: "Edit Category",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item?.id) return;
          helpers.navigate(`/extensions/categories/manage-category?id=${item.id}`);
        },
      },
    ],
  },
];
