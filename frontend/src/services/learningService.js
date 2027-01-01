import api from "./api";

function apiVersion() {
  const base = (api.defaults.baseURL ?? "").replace(/\/+$/, "");
  return base.endsWith("/v1") ? "" : "/v1";
}

function modulesPath(courseId) {
  return `${apiVersion()}/courses/${encodeURIComponent(courseId)}/modules`;
}

function lessonsPath(courseId, moduleId) {
  return `${modulesPath(courseId)}/${encodeURIComponent(moduleId)}/lessons`;
}

export function learningError(error) {
  return (
    error.response?.data?.message ??
    error.message ??
    "The learning request failed."
  );
}

export const learningService = {
  api,

  // Course API

  async listCourses(signal) {
    const { data } = await api.get(`${apiVersion()}/courses`, { signal });

    if (!Array.isArray(data.data)) {
      throw new Error("Invalid course list.");
    }

    return data.data.map((course) => ({ ...course, id: String(course.id) }));
  },

  // Module APIs

  async listModules(courseId, signal) {
    const { data } = await api.get(modulesPath(courseId), { signal });

    if (!Array.isArray(data.data)) {
      throw new Error("Invalid module list.");
    }

    return data.data;
  },

  async getModule(courseId, moduleId, signal) {
    const { data } = await api.get(
      `${modulesPath(courseId)}/${encodeURIComponent(moduleId)}`,
      { signal },
    );

    if (data.data?.id !== moduleId) {
      throw new Error("Invalid module details.");
    }

    return data.data;
  },

  async createModule(courseId, values) {
    const { data } = await api.post(modulesPath(courseId), values);

    return data.data;
  },

  async updateModule(courseId, moduleId, values) {
    const { data } = await api.patch(
      `${modulesPath(courseId)}/${encodeURIComponent(moduleId)}`,
      values,
    );

    return data.data;
  },

  async deleteModule(courseId, moduleId) {
    await api.delete(
      `${modulesPath(courseId)}/${encodeURIComponent(moduleId)}`,
    );
  },

  async reorderModules(courseId, ids) {
    const { data } = await api.patch(`${modulesPath(courseId)}/reorder`, {
      ids,
    });

    return data.data;
  },

  // Lesson APIs

  async listLessons(courseId, moduleId, signal) {
    const { data } = await api.get(lessonsPath(courseId, moduleId), { signal });

    if (!Array.isArray(data.data)) {
      throw new Error("Invalid lesson list.");
    }

    return data.data;
  },

  async getLesson(courseId, moduleId, lessonId, signal) {
    const { data } = await api.get(
      `${lessonsPath(courseId, moduleId)}/${encodeURIComponent(lessonId)}`,
      { signal },
    );

    return data.data;
  },

  async createLesson(courseId, moduleId, values) {
    const { data } = await api.post(lessonsPath(courseId, moduleId), values);

    return data.data;
  },

  async updateLesson(courseId, moduleId, lessonId, values) {
    const { data } = await api.patch(
      `${lessonsPath(courseId, moduleId)}/${encodeURIComponent(lessonId)}`,
      values,
    );

    return data.data;
  },

  async deleteLesson(courseId, moduleId, lessonId) {
    await api.delete(
      `${lessonsPath(courseId, moduleId)}/${encodeURIComponent(lessonId)}`,
    );
  },

  async reorderLessons(courseId, moduleId, ids) {
    const { data } = await api.patch(
      `${lessonsPath(courseId, moduleId)}/reorder`,
      { ids },
    );

    return data.data;
  },
};
