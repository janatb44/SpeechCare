const multer = require("multer");

const path = require("path");

const fs = require("fs");

const uploadFolder =
  path.join(
    __dirname,
    "../../uploads"
  );

if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(
    uploadFolder,
    {
      recursive: true,
    }
  );
}

const storage =
  multer.diskStorage({
    destination(
      request,
      file,
      callback
    ) {
      callback(
        null,
        uploadFolder
      );
    },

    filename(
      request,
      file,
      callback
    ) {
      const uniqueName =
        `${Date.now()}-${Math.round(
          Math.random() * 1000000
        )}`;

      const extension =
        path.extname(
          file.originalname
        );

      callback(
        null,
        `${uniqueName}${extension}`
      );
    },
  });

function fileFilter(
  request,
  file,
  callback
) {
  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (
    !allowedTypes.includes(
      file.mimetype
    )
  ) {
    return callback(
      new Error(
        "Only PDF, DOC, DOCX, JPG, PNG, and WEBP files are allowed."
      )
    );
  }

  callback(null, true);
}

const upload =
  multer({
    storage,
    fileFilter,

    limits: {
      fileSize:
        10 * 1024 * 1024,
    },
  });

module.exports = upload;