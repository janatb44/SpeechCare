const fs =
  require("fs/promises");

async function removeStoredFile(
  filePath
) {
  if (!filePath) {
    return;
  }

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (
      error.code !== "ENOENT"
    ) {
      throw error;
    }
  }
}

module.exports = {
  removeStoredFile,
};
