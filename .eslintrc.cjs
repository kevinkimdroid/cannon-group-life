/* eslint-env node */
require("@rushstack/eslint-patch/modern-module-resolution");

module.exports = {
  root: true,
  extends: [
    "plugin:vue/vue3-essential",
    "eslint:recommended",
    "@vue/eslint-config-typescript/recommended",
    "@vue/eslint-config-prettier",
  ],
  env: {
    "vue/setup-compiler-macros": true,
  },
  rules: {
    "comma-dangle": "off",
    "@typescript-eslint/comma-dangle": "off",
    "prettier/prettier": ["error", { endOfLine: "off" }],
    "javascript.validate.enable": false,

    "no-undef": "off",
    "@typescript-eslint/no-unused-vars": "off",
    "vue/no-unused-vars": "off",
    "vue/no-parsing-error": "off",
    "@typescript-eslint/no-explicit-any": "off",

    "no-console": "warn", 
    "no-unused-vars": "warn" 
  },
};
