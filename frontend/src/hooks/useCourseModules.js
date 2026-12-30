import { useEffect, useState } from "react";
import { learningError, learningService } from "../services/learningService";

export function useLearningCourses(userId, localCourses) {
  const [result, setResult] = useState(null);
  const current = result?.userId === userId ? result : null;

  useEffect(() => {
    const controller = new AbortController();

    learningService
      .listCourses(controller.signal)
      .then((courses) => {
        if (!controller.signal.aborted) setResult({ userId, courses });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ userId, error: learningError(error) });
        }
      });

    return () => controller.abort();
  }, [userId]);

  return {
    loading: !current,
    error: current?.error,
    courses: (current?.courses ?? []).map((course) => ({
      ...course,
      modules:
        localCourses.find(({ id }) => String(id) === String(course.id))
          ?.modules ?? [],
    })),
  };
}

export function useCourseModules(userId, baseCourse, detailId) {
  const courseId = baseCourse?.id;

  const key =
    courseId == null ? null : JSON.stringify([userId, courseId, detailId]);

  const [remote, setRemote] = useState(null);
  const [version, setVersion] = useState(0);

  const result =
    remote?.key === key && remote.version === version ? remote : null;

  useEffect(() => {
    if (key === null) return;

    const controller = new AbortController();

    Promise.all([
      learningService.listModules(courseId, controller.signal),

      detailId
        ? learningService.getModule(courseId, detailId, controller.signal)
        : null,
    ])
      .then(async ([modules, detail]) => {
        const records = detail
          ? modules.map((module) => (module.id === detail.id ? detail : module))
          : modules;

        const modulesWithLessons = await Promise.all(
          records.map(async (module) => ({
            ...module,

            lessons: await learningService.listLessons(
              courseId,
              module.id,
              controller.signal,
            ),
          })),
        );

        if (!controller.signal.aborted) {
          setRemote({
            key,
            version,
            modules: modulesWithLessons,
          });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setRemote({
            key,
            version,
            error: learningError(error),
          });
        }
      });

    return () => controller.abort();
  }, [key, courseId, detailId, version]);

  return {
    course: baseCourse && {
      ...baseCourse,
      modules: result?.modules ?? [],
    },

    loading: key !== null && !result,

    error: result?.error,

    reload: () => setVersion((value) => value + 1),
  };
}

export function syncLessonModules(course, modules) {
  for (const { id, title, description, objectives, lessons = [] } of modules) {
    const local = course.modules.find((module) => module.id === id);

    if (local) {
      Object.assign(local, { title, description, objectives });
    } else {
      course.modules.push({
        id,
        title,
        description,
        objectives,
        lessons: [...lessons],
      });
    }
  }
}
