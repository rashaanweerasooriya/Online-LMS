const databaseName = "online-lms-materials";
const storeName = "materials";
const webCourse = "web-development-fundamentals";

const samples = [
  {
    id: "demo-web-notes",
    courseId: webCourse,
    lessonId: "web-works",
    title: "How the Web Works — Lesson Notes",
    description:
      "A quick reference for browser requests, server responses, and rendering.",
    fileName: "How the Web Works — Lesson Notes.pdf",
    sampleFile: "how-the-web-works.pdf",
    size: 1748,
    type: "document",
  },
  {
    id: "demo-html-notes",
    courseId: webCourse,
    lessonId: "first-html",
    title: "Your First HTML Page — Quick Guide",
    description: "A short guide to the structure of an HTML page.",
    fileName: "Your First HTML Page — Quick Guide.pdf",
    sampleFile: "your-first-html-page.pdf",
    size: 1761,
    type: "document",
  },
];

export const materialFormats = {
  document: {
    label: "Document",
    extensions: ["PDF", "DOC", "DOCX", "PPT", "PPTX"],
  },
  video: { label: "Video", extensions: ["MP4", "WEBM"] },
};

export function materialsUrl(courseId, suffix = "") {
  const query = courseId ? `?${new URLSearchParams({ courseId })}` : "";
  return `/instructor/materials${suffix}${query}`;
}

export function materialFileType(fileName) {
  return fileName.split(".").pop().toUpperCase();
}

export function materialFileSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(storeName, {
        keyPath: ["owner", "id"],
      });
      store.createIndex("owner", "owner");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transact(mode, operation) {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      let request;
      try {
        request = operation(transaction.objectStore(storeName));
      } catch (error) {
        transaction.abort();
        reject(error);
        return;
      }
      transaction.oncomplete = () => resolve(request?.result);
      transaction.onabort = () =>
        reject(
          transaction.error ??
            new Error("The browser cancelled the material update."),
        );
    });
  } finally {
    database.close();
  }
}

export async function readMaterials(userId) {
  const records = await transact("readonly", (store) =>
    store.index("owner").getAll(String(userId)),
  );
  const materials = new Map(samples.map((sample) => [sample.id, sample]));
  for (const record of records) {
    if (record.deleted) materials.delete(record.id);
    else materials.set(record.id, record);
  }
  return [...materials.values()].sort(
    (left, right) => (right.updatedAt ?? 0) - (left.updatedAt ?? 0),
  );
}

export async function readUploadedLessonMaterials(courseId, lessonId) {
  const records = await transact("readonly", (store) => store.getAll());

  return records
    .filter(
      (record) =>
        record.courseId === courseId &&
        record.lessonId === lessonId &&
        !record.deleted &&
        record.file,
    )
    .sort((left, right) => (right.updatedAt ?? 0) - (left.updatedAt ?? 0));
}

export function saveMaterial(userId, material) {
  return transact("readwrite", (store) =>
    store.put({
      ...material,
      owner: String(userId),
      updatedAt: Date.now(),
    }),
  );
}

export function deleteMaterial(userId, id) {
  const owner = String(userId);
  return transact("readwrite", (store) => {
    if (samples.some((sample) => sample.id === id))
      return store.put({ owner, id, deleted: true });
    return store.delete([owner, id]);
  });
}

export function downloadMaterial(material) {
  const blobUrl = material.file ? URL.createObjectURL(material.file) : "";
  const link = document.createElement("a");
  link.href =
    blobUrl ||
    `${import.meta.env.BASE_URL}demo-materials/${material.sampleFile}`;
  link.download = material.fileName;
  document.body.append(link);
  link.click();
  link.remove();
  if (blobUrl) setTimeout(() => URL.revokeObjectURL(blobUrl), 1_000);
}
