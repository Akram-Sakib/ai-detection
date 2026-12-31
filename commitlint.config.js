/** @type {import("@commitlint/types").UserConfig} */
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-enum": [
      2,
      "always",
      [
        "checker",
        "examples",
        "writer",
        "history",
        "guide",
        "ui",
        "deps",
        "ci",
        "repo",
      ],
    ],
  },
};
