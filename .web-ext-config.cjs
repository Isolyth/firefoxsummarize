module.exports = {
  ignoreFiles: [
    "package.json",
    "package-lock.json",
    "node_modules",
    ".web-ext-config.cjs",
    "web-ext-artifacts",
    "*.xpi",
    "*.zip",
    ".git",
    ".gitignore",
    "README.md"
  ],
  build: {
    overwriteDest: true
  }
};
