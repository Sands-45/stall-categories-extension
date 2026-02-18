import type { StallExtension } from "@use-stall/types";
import { LOOK_UP } from "./look-up";

const app: StallExtension = {
  pages: [
    {
      index: false,
      id: "manage-category",
      title: "Manage Category",
      description: "Create or update category details",
      ui: "manage_category",
    },
    {
      index: false,
      id: "view-category",
      title: "View Category",
      description: "View category details and linked products",
      ui: "view_category",
    },
  ],
  lookup: LOOK_UP,
};

export default app;
