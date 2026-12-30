import { useEffect, useState } from "react";

import {
  Download,
  FileText,
  Image as ImageIcon,
  Pencil,
  Search,
  Trash2,
  Upload,
  Video,
} from "lucide-react";

import { Link, useLocation, useSearchParams } from "react-router-dom";

import ConfirmModal from "../../components/project-specific/ConfirmModal";

import { useAuth } from "../../context/AuthContext";

import { readSavedCourseContent } from "../../services/courseContentStore";

import {
  useLearningCourses,
  useCourseModules,
} from "../../hooks/useCourseModules";

import { learningError } from "../../services/learningService";

import {
  deleteMaterial,
  downloadMaterial,
  materialFileType,
  materialsUrl,
  readMaterials,
} from "../../services/learningMaterialsStore";

const control =
  "h-10 max-w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-blue-600";

const iconAction =
  "grid size-8 shrink-0 place-items-center rounded-md text-slate-600 hover:bg-blue-50 hover:text-blue-700";

export default function LearningMaterials() {
  const { user } = useAuth();

  const userId = user?.id ?? user?.email ?? "instructor";

  const [params, setParams] = useSearchParams();

  const { state } = useLocation();

  const {
    courses,
    loading: coursesLoading,
    error: coursesError,
  } = useLearningCourses(userId, readSavedCourseContent(userId));

  const baseCourse =
    courses.find(({ id }) => id === params.get("courseId")) ?? courses[0];

  const {
    course,
    loading: modulesLoading,
    error: modulesError,
    reload,
  } = useCourseModules(userId, baseCourse);

  const courseId = baseCourse?.id;

  const lessons = new Map(
    (course?.modules ?? []).flatMap(({ lessons }) =>
      lessons.map(({ id, title }) => [id, title]),
    ),
  );

  const [materialResult, setMaterialResult] = useState(null);

  const materials =
    materialResult && courseId && materialResult.courseId === courseId
      ? materialResult.records
      : null;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  const [pendingDelete, setPendingDelete] = useState(null);

  const [deleting, setDeleting] = useState(false);

  // Load learning materials from backend
  useEffect(() => {
    if (!courseId) return;

    const controller = new AbortController();

    readMaterials(userId, courseId, controller.signal)
      .then((records) => {
        if (!controller.signal.aborted) {
          setMaterialResult({
            courseId,
            records,
          });
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(learningError(requestError));
        }
      });

    return () => controller.abort();
  }, [userId, courseId]);

  const term = query.trim().toLowerCase();

  const rows = (materials ?? []).filter(
    (material) =>
      material.courseId === courseId &&
      (!filter || material.type === filter) &&
      [material.title, material.fileName, lessons.get(material.lessonId)].some(
        (value) => value?.toLowerCase().includes(term),
      ),
  );

  // Delete learning material
  async function confirmDelete() {
    if (deleting || !pendingDelete) return;

    const target = pendingDelete;

    setDeleting(true);
    setError("");

    try {
      await deleteMaterial(userId, target.courseId, target.id);

      setMaterialResult((result) =>
        result?.courseId === target.courseId
          ? {
              ...result,
              records: result.records.filter(({ id }) => id !== target.id),
            }
          : result,
      );

      setPendingDelete(null);
    } catch (requestError) {
      setError(learningError(requestError));
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  // Download learning material
  async function download(material) {
    setError("");

    try {
      await downloadMaterial(material);
    } catch (requestError) {
      setError(learningError(requestError));
    }
  }

  if (coursesLoading || modulesLoading) {
    return <p role="status">Loading courses and lessons…</p>;
  }

  if (coursesError) {
    return <p role="alert">{coursesError}</p>;
  }

  if (modulesError) {
    return (
      <div role="alert">
        {modulesError}

        <button type="button" onClick={reload}>
          Try again
        </button>
      </div>
    );
  }

  if (!course) {
    return <p>No courses are available.</p>;
  }

  return (
    <div className="space-y-5 text-sm text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-slate-600">
          Upload and organize files attached to your lessons.
        </p>

        <Link
          to={materialsUrl(course.id, "/upload")}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 font-medium text-white hover:bg-blue-700"
        >
          <Upload className="size-4" aria-hidden="true" />
          Upload material
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          className={`${control} font-medium`}
          aria-label="Course"
          value={course.id}
          disabled={deleting}
          onChange={(event) => {
            setError("");
            setPendingDelete(null);

            setParams({ courseId: event.target.value }, { replace: true });
          }}
        >
          {courses.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>

        <label className="relative min-w-48 flex-1">
          <span className="sr-only">Search files or lessons</span>

          <Search
            className="pointer-events-none absolute top-3 left-3 size-4 text-slate-500"
            aria-hidden="true"
          />

          <input
            type="search"
            className={`${control} w-full pl-9`}
            placeholder="Search files or lessons"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <select
          className={control}
          aria-label="File type"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="">All file types</option>
          <option value="document">Documents</option>
          <option value="video">Videos</option>
          <option value="image">Images</option>
        </select>
      </div>

      {state?.message && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800"
        >
          {state.message}
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-800">
          {error}
        </p>
      )}

      <section
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        aria-labelledby="resource-library"
      >
        <header className="border-b border-slate-200 px-5 py-4">
          <h2 id="resource-library" className="text-base font-semibold">
            Resource Library
          </h2>

          <p className="text-xs text-slate-600">{course.title}</p>
        </header>

        <div className="overflow-x-auto">
          <table
            className="w-full min-w-[640px] text-left"
            aria-labelledby="resource-library"
          >
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th scope="col" className="w-[48%] px-5 py-3 font-medium">
                  File
                </th>

                <th scope="col" className="px-5 py-3 font-medium">
                  Attached lesson
                </th>

                <th scope="col" className="px-5 py-3 font-medium">
                  Type
                </th>

                <th scope="col" className="px-5 py-3 font-medium">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {rows.map((material) => {
                const Icon =
                  material.type === "video"
                    ? Video
                    : material.type === "image"
                      ? ImageIcon
                      : FileText;

                return (
                  <tr key={material.id}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>

                        <div className="min-w-0">
                          <p className="font-semibold break-words">
                            {material.title}
                          </p>

                          <p className="text-xs break-all text-slate-600">
                            {material.fileName}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3 text-slate-600">
                      {lessons.get(material.lessonId) ?? "Lesson unavailable"}
                    </td>

                    <td className="px-5 py-3">
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                        {materialFileType(material.fileName)}
                      </span>
                    </td>

                    <td className="px-5 py-3">
                      <div className="flex items-center">
                        <Link
                          className={iconAction}
                          to={materialsUrl(
                            course.id,
                            `/${encodeURIComponent(material.id)}/edit`,
                          )}
                          aria-label={`Edit ${material.title}`}
                          title="Edit material"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </Link>

                        <button
                          type="button"
                          className={iconAction}
                          aria-label={`Download ${material.title}`}
                          title="Download file"
                          onClick={() => download(material)}
                        >
                          <Download className="size-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          className={iconAction}
                          aria-label={`Delete ${material.title}`}
                          title="Delete material"
                          disabled={deleting}
                          onClick={() => setPendingDelete(material)}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!rows.length && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-8 text-center text-slate-600"
                  >
                    {materials === null
                      ? error
                        ? "The resource library is unavailable."
                        : "Loading materials…"
                      : term || filter
                        ? "No materials match your filters."
                        : "No materials uploaded for this course."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmModal
        isOpen={Boolean(pendingDelete)}
        title="Delete material?"
        message={`Delete “${pendingDelete?.title}” from this course?`}
        confirmText={deleting ? "Deleting…" : "Delete material"}
        onConfirm={confirmDelete}
        onCancel={() => {
          if (!deleting) {
            setPendingDelete(null);
          }
        }}
      />
    </div>
  );
}
