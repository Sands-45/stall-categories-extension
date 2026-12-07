import React from "react";
import { motion } from "framer-motion";
import { host } from "@use-stall/extensions/host";
import type {
  RuntimeProps,
  UnifiedCategoryType,
  UnifiedInventoryItemType,
  UnifiedProductType,
  UnifiedVariantsType,
} from "@use-stall/types";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  capitalize_words,
  format_currency,
  safe_to_number,
  product_price,
  safe_to_string,
  sum_stock,
  to_string_array,
} from "./utils";

const { db, session, useLiveQuery } = host;

const page_transition_variants = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 16 },
};

const get_initial_tab = (tab_query: string | null) => {
  if (tab_query === "products") return "products";
  return "overview";
};

const ViewCategoryPage = ({ base_currency }: RuntimeProps) => {
  const navigate = useNavigate();
  const [search_params] = useSearchParams();

  const category_id = search_params.get("id") ?? "";
  const tab_query = search_params.get("tab");
  const [active_tab, set_active_tab] = React.useState<string>(() =>
    get_initial_tab(tab_query),
  );

  React.useEffect(() => {
    set_active_tab(get_initial_tab(tab_query));
  }, [tab_query]);

  const category = useLiveQuery(
    () => db.categories.get(category_id),
    [category_id],
  ) as UnifiedCategoryType | undefined;

  const linked_products = useLiveQuery(
    async () => {
      const products = (await db.products.toArray()) as UnifiedProductType[];
      return products.filter((product) =>
        to_string_array(product.categories).includes(category_id),
      );
    },
    [category_id],
    [],
  ) as UnifiedProductType[];

  const product_ids = linked_products.map((product) => product.id);

  const variants = useLiveQuery(
    () => {
      if (!product_ids.length) return Promise.resolve([]);
      return db.variants.where("product_id").anyOf(product_ids).toArray();
    },
    [product_ids.join(",")],
    [],
  ) as UnifiedVariantsType[];

  const levels = useLiveQuery(
    () => {
      if (!product_ids.length) return Promise.resolve([]);
      return db.inventory_levels.where("product_id").anyOf(product_ids).toArray();
    },
    [product_ids.join(",")],
    [],
  ) as UnifiedInventoryItemType[];

  const location = session.location()?.id ?? "";
  const currency = session.currency() || base_currency || "USD";

  if (!category_id) {
    return (
      <div className="h-full w-full flex items-center justify-center p-5">
        <p className="text-sm text-muted-foreground">
          Missing category id in route. Open a category from Lookup.
        </p>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="h-full w-full flex items-center justify-center p-5">
        <p className="text-sm text-muted-foreground">Loading category details...</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={page_transition_variants}
      initial="initial"
      animate="animate"
      exit="exit"
      key="view-category"
      className="h-full w-full overflow-hidden overflow-y-auto p-5 flex justify-center"
    >
      <div className="w-full max-w-4xl min-h-full h-fit pb-6">
        <div className="sticky -top-5 z-10 backdrop-blur-sm py-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-9 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Back
          </button>
        </div>

        <div className="mt-3 grid gap-4">
          <section className="rounded-xl border border-border bg-background p-4">
            <div className="flex items-start gap-4">
              {category.thumbnail ? (
                <img
                  src={category.thumbnail}
                  alt={category.name}
                  className="h-20 w-20 shrink-0 rounded-lg border border-border object-cover"
                />
              ) : (
                <div className="h-20 w-20 shrink-0 rounded-lg border border-border bg-muted flex items-center justify-center text-xs text-muted-foreground">
                  No image
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-semibold break-words">{category.name}</h1>
                <p className="mt-1 text-sm text-muted-foreground break-words">
                  {category.description || "No description provided"}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md border border-border px-2 py-1">
                    Products: {safe_to_number(category.count)}
                  </span>
                  <span className="rounded-md border border-border px-2 py-1">
                    Parent: {safe_to_string(category.parent_id)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-background p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => set_active_tab("overview")}
                className={`h-8 rounded-md px-3 text-xs font-medium ${
                  active_tab === "overview"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted"
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => set_active_tab("products")}
                className={`h-8 rounded-md px-3 text-xs font-medium ${
                  active_tab === "products"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted"
                }`}
              >
                Linked Products
              </button>
            </div>

            {active_tab === "overview" && (
              <div className="grid gap-2 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Category ID</span>
                  <span className="font-medium break-all">{category.id}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium">{category.name}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Description</span>
                  <span className="font-medium text-right">
                    {safe_to_string(category.description)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Product Count</span>
                  <span className="font-medium">{safe_to_number(category.count)}</span>
                </div>
              </div>
            )}

            {active_tab === "products" && (
              <div className="grid gap-2">
                {linked_products.length > 0 ? (
                  linked_products.map((product) => (
                    <div
                      key={product.id}
                      className="rounded-md border border-border p-3 text-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold break-words">{product.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {format_currency(
                            product_price(
                              variants.filter((variant) => variant.product_id === product.id),
                              location,
                            )?.price,
                            currency,
                          )}
                        </p>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs md:grid-cols-4">
                        <span>Brand: {safe_to_string(product.brand)}</span>
                        <span>Type: {capitalize_words(product.type)}</span>
                        <span>Status: {capitalize_words(product.status)}</span>
                        <span>In Stock: {sum_stock(levels.filter((level) => level.product_id === product.id))}</span>
                      </div>

                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/extensions/products/view-product?id=${product.id}`)
                          }
                          className="h-8 rounded-md border border-border px-3 text-xs font-medium hover:bg-muted"
                        >
                          View Product
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No products linked to this category.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </motion.div>
  );
};

export default React.memo(ViewCategoryPage);
