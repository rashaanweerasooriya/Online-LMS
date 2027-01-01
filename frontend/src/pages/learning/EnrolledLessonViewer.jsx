import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useCourseFlow from "../../hooks/useCourseFlow";
import api, { getApiErrorMessage } from "../../services/api";
import {
  completeCourseLesson,
  courseFlowPaths,
  enrollmentForDisplay,
} from "../../services/courseFlowApi";

const panel = "rounded-2xl border border-slate-200 bg-white p-5";
const action =
  "rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50";

function ResourceList({ materials, lessonPath }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (preview?.url) URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  async function open(file, download) {
    setBusy(true);
    setError("");

    try {
      const base = (api.defaults.baseURL ?? "").replace(/\/+$/, "");
      const version = base.endsWith("/v1") ? "" : "/v1";
      const path = `${version}${lessonPath}/materials/${encodeURIComponent(file.id)}`;
      const { data } = await api.get(path, { responseType: "blob" });
      const url = URL.createObjectURL(data);

      if (!download) {
        setPreview({ url, file });
        return;
      }

      const link = document.createElement("a");
      link.href = url;
      link.download = file.fileName;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Could not load the learning material."),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={panel}>
      <h2 className="font-semibold">Lesson Resources</h2>

      {!materials.length && (
        <p className="mt-2 text-slate-600">No files for this lesson yet.</p>
      )}

      <ul className="divide-y divide-slate-100">
        {materials.map((file) => (
          <li key={file.id} className="flex flex-wrap items-center gap-2 py-3">
            <span className="min-w-0 flex-1 break-words">{file.title}</span>

            {["application/pdf", "video/mp4", "video/webm"].includes(
              file.mimeType,
            ) && (
              <button
                type="button"
                className={action}
                disabled={busy}
                onClick={() => open(file, false)}
              >
                Preview
              </button>
            )}

            <button
              type="button"
              className={action}
              disabled={busy}
              onClick={() => open(file, true)}
            >
              Download
            </button>
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}

      {preview && (
        <div className="mt-4">
          <button
            type="button"
            className={action}
            onClick={() => setPreview(null)}
          >
            Close preview
          </button>

          {preview.file.mimeType === "application/pdf" ? (
            <object
              className="mt-3 h-[28rem] w-full"
              data={preview.url}
              type="application/pdf"
              aria-label={preview.file.title}
            >
              <a href={preview.url} target="_blank" rel="noreferrer">
                Open PDF
              </a>
            </object>
          ) : (
            <video
              className="mt-3 w-full rounded-xl"
              controls
              src={preview.url}
            />
          )}
        </div>
      )}
    </section>
  );
}

export default function EnrolledLessonViewer({ Player }) {
  const [params, setParams] = useSearchParams();
  const [savingLesson, setSavingLesson] = useState(null);
  const [saveError, setSaveError] = useState(null);

  const coursesResult = useCourseFlow(courseFlowPaths.myCourses);
  const courses = (coursesResult.data ?? [])
    .map(enrollmentForDisplay)
    .map(({ course }) => course);

  const courseId = params.get("courseId") ?? courses[0]?.id;
  const selectedCourse = courses.find(({ id }) => id === courseId);
  const root = selectedCourse
    ? `/student/learning/courses/${encodeURIComponent(courseId)}`
    : null;

  const outline = useCourseFlow(root);
  const progress = useCourseFlow(root ? `${root}/progress` : null);
  const completed = new Set(progress.data?.completedLessonIds ?? []);

  const classId = params.get("classId");
  const session = useCourseFlow(
    root && classId
      ? `${root}/live-classes/${encodeURIComponent(classId)}`
      : null,
  );

  const modules = outline.data?.modules ?? [];
  const lessons = modules.flatMap((module) => module.lessons);
  const selectedId = params.get("lessonId") ?? lessons[0]?.id;
  const selected = lessons.find(({ id }) => id === selectedId);
  const lessonPath =
    root && selected
      ? `${root}/lessons/${encodeURIComponent(selected.id)}`
      : null;

  const detail = useCourseFlow(lessonPath);
  const row = detail.data;
  const error = coursesResult.error || outline.error || detail.error;

  async function markComplete() {
    setSavingLesson(lessonPath);
    setSaveError(null);

    try {
      await completeCourseLesson(lessonPath);
      progress.reload();
    } catch (error) {
      setSaveError({ lessonPath, message: getApiErrorMessage(error) });
    } finally {
      setSavingLesson(null);
    }
  }

  function selectLesson(id) {
    const next = new URLSearchParams(params);
    next.set("courseId", courseId);
    next.set("lessonId", id);
    setParams(next);
  }

  return (
    <div className="space-y-5 text-sm">
      <label className="block">
        <span className="mr-3 font-medium">Course</span>
        <select
          className={action}
          value={selectedCourse?.id ?? ""}
          onChange={(event) => setParams({ courseId: event.target.value })}
        >
          <option disabled value="">
            Choose an enrolled course
          </option>
          {courses.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </label>

      {session.data?.meetingUrl && (
        <section
          className={`${panel} flex flex-wrap items-center justify-between gap-3`}
        >
          <p className="font-semibold">{session.data.topic}</p>
          <a
            className="rounded-lg bg-blue-600 px-4 py-2 text-white"
            href={session.data.meetingUrl}
            target="_blank"
            rel="noreferrer"
          >
            Open live meeting
          </a>
        </section>
      )}

      {session.error && (
        <p role="alert" className="text-red-700">
          {session.error}
        </p>
      )}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}

      {(coursesResult.loading || outline.loading || detail.loading) && (
        <p role="status">Loading lessons…</p>
      )}

      {root && !outline.loading && !outline.error ? (
        <div className="grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-5">
            {!selected && (
              <p className={panel}>
                {lessons.length
                  ? "That lesson is unavailable."
                  : "No published lessons yet."}
              </p>
            )}

            {row && (
              <>
                <section className={panel}>
                  <Player
                    key={row.id}
                    lesson={{
                      ...row,
                      reading: row.content?.split(/\r?\n/).filter(Boolean),
                    }}
                  />
                  <h2 className="mt-4 font-semibold">{row.title}</h2>
                  <p className="text-slate-600">{row.duration} min</p>
                  <p className="mt-3 whitespace-pre-wrap">{row.description}</p>

                  <button
                    type="button"
                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
                    disabled={
                      Boolean(savingLesson) ||
                      progress.loading ||
                      Boolean(progress.error) ||
                      completed.has(row.id)
                    }
                    onClick={markComplete}
                  >
                    {completed.has(row.id)
                      ? "Completed"
                      : savingLesson === lessonPath
                        ? "Saving…"
                        : "Mark Complete"}
                  </button>

                  {saveError?.lessonPath === lessonPath && (
                    <p role="alert" className="mt-2 text-red-700">
                      {saveError.message}
                    </p>
                  )}
                </section>

                <ResourceList
                  key={row.id}
                  materials={row.materials}
                  lessonPath={lessonPath}
                />
              </>
            )}
          </div>

          <aside className={panel}>
            <h2 className="font-semibold">Course Content</h2>

            {progress.error && (
              <p role="alert" className="mt-2 text-red-700">
                {progress.error}
              </p>
            )}

            {progress.data && (
              <div className="mt-3 space-y-2">
                <p>
                  {progress.data.completedLessons} of{" "}
                  {progress.data.totalLessons} lessons completed ·{" "}
                  {progress.data.percent}%
                </p>
                <progress
                  className="w-full"
                  value={progress.data.percent}
                  max={100}
                  aria-label="Course progress"
                />
                {progress.data.isComplete && (
                  <p className="font-medium text-emerald-800">
                    Course completed
                  </p>
                )}
              </div>
            )}

            {modules.map((module) => (
              <section className="mt-4" key={module.id}>
                <h3 className="font-medium">{module.title}</h3>

                {module.lessons.map((lesson) => (
                  <button
                    type="button"
                    key={lesson.id}
                    aria-pressed={selectedId === lesson.id}
                    onClick={() => selectLesson(lesson.id)}
                    className={`mt-1 block w-full rounded-lg px-3 py-2 text-left ${
                      selectedId === lesson.id
                        ? "bg-blue-50 text-blue-700"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    {lesson.title}
                  </button>
                ))}
              </section>
            ))}
          </aside>
        </div>
      ) : (
        !coursesResult.loading &&
        !error &&
        !root && (
          <p className={panel}>
            Choose an enrolled course.{" "}
            <Link to="/student/my-courses" className="text-blue-700 underline">
              My Courses
            </Link>
          </p>
        )
      )}
    </div>
  );
}
