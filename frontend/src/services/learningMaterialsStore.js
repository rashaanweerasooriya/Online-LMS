import api from "./api";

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
  video: {
    label: "Video",
    extensions: ["MP4", "WEBM"],
  },
  image: {
    label: "Image",
    extensions: ["JPG", "JPEG", "PNG", "GIF", "WEBP"],
  },
};

export function materialsUrl(courseId, suffix = "") {
  const query = courseId ? `?${new URLSearchParams({ courseId })}` : "";

  return `/instructor/materials${suffix}${query}`;
}

export function materialFileType(fileName) {
  return fileName.split(".").pop().toUpperCase();
}

export function materialFileSize(bytes) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${bytes} B`;
}

// Existing IndexedDB data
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

export async function readLegacyMaterials(userId) {
  const records = await transact("readonly", (store) =>
    store.index("owner").getAll(String(userId)),
  );

  const materials = new Map(samples.map((sample) => [sample.id, sample]));

  for (const record of records) {
    if (record.deleted) {
      materials.delete(record.id);
    } else {
      materials.set(record.id, record);
    }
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

// BE-14 Learning Material APIs

export const maxMaterialSize = 10 * 1024 * 1024;

function materialsApiPath(courseId, materialId) {
  const base = (api.defaults.baseURL ?? "").replace(/\/+$/, "");

  const version = base.endsWith("/v1") ? "" : "/v1";

  const root = `${version}/courses/${encodeURIComponent(courseId)}/materials`;

  return materialId ? `${root}/${encodeURIComponent(materialId)}` : root;
}

// View all learning materials
export async function readMaterials(_userId, courseId, signal) {
  const { data } = await api.get(materialsApiPath(courseId), { signal });

  if (!Array.isArray(data.data)) {
    throw new Error("Invalid material list.");
  }

  return data.data;
}

// View material details
export async function readMaterial(courseId, materialId, signal) {
  const { data } = await api.get(materialsApiPath(courseId, materialId), {
    signal,
  });

  return data.data;
}

// Upload or update material
export async function saveMaterial(_userId, material) {
  const form = new FormData();

  for (const key of ["lessonId", "title", "description", "type"]) {
    form.append(key, material[key] ?? "");
  }

  if (material.file) {
    form.append("file", material.file);
  }

  const config = {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  };

  const response = material.id
    ? await api.patch(
        materialsApiPath(material.courseId, material.id),
        form,
        config,
      )
    : await api.post(materialsApiPath(material.courseId), form, config);

  return response.data.data;
}

// Delete material
export function deleteMaterial(_userId, courseId, id) {
  return api.delete(materialsApiPath(courseId, id));
}

// Download material
export async function downloadMaterial(material) {
  const response = await api.get(
    `${materialsApiPath(material.courseId, material.id)}/download`,
    {
      responseType: "blob",
    },
  );

  const blobUrl = URL.createObjectURL(response.data);

  const link = document.createElement("a");

  link.href = blobUrl;
  link.download = material.fileName;

  document.body.append(link);

  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}
