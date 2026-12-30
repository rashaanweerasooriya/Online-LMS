const path = require("node:path");
const repository = require("../repositories/materialRepository");

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const formats = {
  ".pdf": ["document", "application/pdf"],
  ".doc": ["document", "application/msword"],
  ".docx": [
    "document",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  ".ppt": ["document", "application/vnd.ms-powerpoint"],
  ".pptx": [
    "document",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ],
  ".mp4": ["video", "video/mp4"],
  ".webm": ["video", "video/webm"],
  ".jpg": ["image", "image/jpeg"],
  ".jpeg": ["image", "image/jpeg"],
  ".png": ["image", "image/png"],
  ".gif": ["image", "image/gif"],
  ".webp": ["image", "image/webp"],
};

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

// Validate file signatures
function signatureMatches(ext, b) {
  const hex = (prefix) =>
    b.subarray(0, prefix.length / 2).toString("hex") === prefix;

  const ascii = (start, end) => b.toString("ascii", start, end);

  const has = (name) => b.includes(Buffer.from(name));

  switch (ext) {
    case ".pdf":
      return ascii(0, 5) === "%PDF-";

    case ".doc":
    case ".ppt":
      return hex("d0cf11e0a1b11ae1");

    case ".docx":
      return (
        hex("504b0304") &&
        has("[Content_Types].xml") &&
        has("word/document.xml")
      );

    case ".pptx":
      return (
        hex("504b0304") &&
        has("[Content_Types].xml") &&
        has("ppt/presentation.xml")
      );

    case ".mp4":
      return ascii(4, 8) === "ftyp";

    case ".webm":
      return hex("1a45dfa3");

    case ".jpg":
    case ".jpeg":
      return hex("ffd8ff");

    case ".png":
      return hex("89504e470d0a1a0a");

    case ".gif":
      return ["GIF87a", "GIF89a"].includes(ascii(0, 6));

    case ".webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";

    default:
      return false;
  }
}

// Validate uploaded file
function attachment(file, type) {
  if (!file || !file.buffer?.length) {
    fail("Choose a non-empty file.");
  }

  if (file.buffer.length > MAX_FILE_SIZE) {
    fail("File must be 10 MB or smaller.", 413);
  }

  const fileName = path
    .basename(file.originalname.replace(/\\/g, "/"))
    .replace(/[\u0000-\u001f\u007f]/g, "_");

  if (!fileName || fileName.length > 255) {
    fail("Invalid file name.");
  }

  const ext = path.extname(fileName).toLowerCase();
  const format = formats[ext];

  if (!format || format[0] !== type) {
    fail("File format does not match material type.", 415);
  }

  if (!signatureMatches(ext, file.buffer)) {
    fail("File content does not match its extension.", 415);
  }

  return {
    fileName,
    mimeType: format[1],
    size: file.buffer.length,
    fileData: file.buffer,
  };
}

// Validate material details
function details(body, previous = {}) {
  const title = body.title ?? previous.title;
  const description = body.description ?? previous.description ?? "";

  const type = body.type ?? previous.type;
  const lessonId = body.lessonId ?? previous.lessonId;

  if (typeof title !== "string" || !title.trim() || title.trim().length > 120) {
    fail("Enter a valid material title.");
  }

  if (typeof description !== "string" || description.length > 10000) {
    fail("Invalid description.");
  }

  if (!["document", "video", "image"].includes(type)) {
    fail("Invalid material type.");
  }

  if (typeof lessonId !== "string" || !lessonId || lessonId.length > 36) {
    fail("Select an available lesson.");
  }

  return {
    title: title.trim(),
    description,
    type,
    lessonId,
  };
}

// Upload material
async function create(courseId, body, file) {
  const data = details(body ?? {});

  return repository.create(courseId, {
    ...data,
    ...attachment(file, data.type),
  });
}

// Update material
async function update(courseId, id, body, file) {
  return repository.update(courseId, id, (previous) => {
    const data = details(body ?? {}, previous);

    if (file) {
      return {
        ...data,
        ...attachment(file, data.type),
      };
    }

    if (data.type !== previous.type) {
      fail("Attach a replacement file when changing material type.");
    }

    return data;
  });
}

module.exports = {
  MAX_FILE_SIZE,
  list: repository.list,
  detail: repository.detail,
  download: repository.download,
  create,
  update,
  remove: repository.remove,
};
