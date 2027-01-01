import { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  Download,
  FileText,
  Lock,
  Play,
  Video,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import EnrolledLessonViewer from "./EnrolledLessonViewer";
import { useAuth } from "../../context/AuthContext";
import {
  classStatus,
  readStudentLiveClasses,
} from "../../services/liveClassesStore";
import { cataloguePath } from "../../services/studentCatalogueStore";
import {
  completeStudentLesson,
  completedLessonIds,
  studentLessonCourse,
  studentLessonCourses,
  studentLessonMaterials,
} from "../../services/studentLessonStore";

const panel = "overflow-hidden rounded-2xl border border-slate-200 bg-white";
const classDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Colombo",
  day: "numeric",
  month: "short",
});

const assetUrl = (file) => `${import.meta.env.BASE_URL}demo-materials/${file}`;

function lessonVideoSource(value) {
  if (!/^https?:\/\//i.test(value ?? "")) return undefined;

  try {
    const url = new URL(value);
    const youtubeId = [
      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
    ].includes(url.hostname)
      ? (url.searchParams.get("v") ??
        url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1])
      : url.hostname === "youtu.be"
        ? url.pathname.slice(1)
        : null;

    if (youtubeId && /^[\w-]{11}$/.test(youtubeId)) {
      return {
        embed: `https://www.youtube-nocookie.com/embed/${youtubeId}`,
        link: url.href,
      };
    }

    return /\.(mp4|webm|ogg|ogv)$/i.test(url.pathname)
      ? { file: url.href, link: url.href }
      : { link: url.href };
  } catch {
    return undefined;
  }
}

function LessonPlayer({ lesson, videoUrl }) {
  const [playing, setPlaying] = useState(false);
  const linkedVideo = lessonVideoSource(lesson.videoUrl);
  const file = videoUrl ?? linkedVideo?.file;

  if (file || linkedVideo?.embed) {
    if (!playing) {
      return (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-xl bg-[linear-gradient(145deg,#0b1326_0%,#062b70_54%,#0b1222_100%)] text-[13px]! text-blue-100 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <span className="grid size-14 place-items-center rounded-full border border-white/25 bg-white/10">
            <Play
              className="size-5 translate-x-0.5 fill-current text-white"
              aria-hidden="true"
            />
          </span>
          {linkedVideo || !lesson.previewFile
            ? "Play lesson video"
            : "Play lesson preview"}
        </button>
      );
    }

    return file ? (
      <video
        className="aspect-video w-full rounded-xl bg-slate-950"
        controls
        autoPlay
        playsInline
        aria-label={`Lesson video: ${lesson.title}`}
        src={file}
      />
    ) : (
      <iframe
        className="aspect-video w-full rounded-xl bg-slate-950"
        title={lesson.title}
        src={`${linkedVideo.embed}?autoplay=1`}
        allow="autoplay; encrypted-media"
        allowFullScreen
      />
    );
  }

  if (linkedVideo?.link) {
    return (
      <a
        href={linkedVideo.link}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 font-medium text-blue-700 hover:underline"
      >
        <Play className="size-4" aria-hidden="true" /> Open lesson video
      </a>
    );
  }

  if (lesson.type === "Video") {
    return (
      <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
        No video is available for this lesson.
      </p>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
      <h3 className="flex items-center gap-2 font-semibold">
        <FileText className="size-4 text-blue-700" aria-hidden="true" />
        Reading lesson
      </h3>
      {lesson.reading?.length ? (
        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-6 text-slate-700">
          {lesson.reading.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-slate-600">
          No reading notes are available for this lesson.
        </p>
      )}
    </div>
  );
}

const mediaType = {
  pdf: "application/pdf",
  mp4: "video/mp4",
  webm: "video/webm",
};

function useLessonUploads(userId, courseId, lessonId, preview) {
  const [loaded, setLoaded] = useState(null);

  useEffect(() => {
    if (!lessonId) return;

    let active = true;
    const urls = [];

    studentLessonMaterials(userId, courseId, lessonId, preview)
      .then((materials) => {
        if (!active) return;

        const files = materials.map(({ owner, id, title, file, fileName }) => {
          const extension = fileName?.split(".").pop().toLowerCase();
          const url = URL.createObjectURL(
            mediaType[extension]
              ? new Blob([file], { type: mediaType[extension] })
              : file,
          );

          urls.push(url);

          return {
            id: `${owner}:${id}`,
            name: title,
            fileName,
            url,
            extension,
          };
        });

        setLoaded({ lessonId, files });
      })
      .catch(() => {
        if (active) {
          setLoaded({
            lessonId,
            files: [],
            error: "Uploaded materials could not be loaded in this browser.",
          });
        }
      });

    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [userId, courseId, lessonId, preview]);

  return loaded && loaded.lessonId === lessonId ? loaded : { files: [] };
}

function LessonResources({ resources, error }) {
  const [selectedPdf, setSelectedPdf] = useState(null);
  const pdf = resources.find(
    ({ id, extension }) => id === selectedPdf && extension === "pdf",
  );

  return (
    <section className={panel} aria-labelledby="lesson-resources">
      <header className="border-b border-slate-200 px-5 py-4">
        <h2 id="lesson-resources" className="text-[15px] font-semibold">
          Lesson Resources
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          {resources.length} downloadable{" "}
          {resources.length === 1 ? "file" : "files"}
        </p>
      </header>

      {error && (
        <p role="status" className="px-5 py-3 text-slate-600">
          {error}
        </p>
      )}

      {resources.length ? (
        <ul className="divide-y divide-slate-200">
          {resources.map(({ id, name, fileName, extension, url, demo }) => (
            <li
              key={id}
              className="flex min-h-[61px] items-center gap-3 px-5 py-2.5"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
                <FileText className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 break-words">
                {extension === "pdf" ? (
                  <button
                    type="button"
                    onClick={() => setSelectedPdf(pdf?.id === id ? null : id)}
                    aria-label={`Preview ${name}`}
                    aria-expanded={pdf?.id === id}
                    className="text-left font-semibold! hover:text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    {name}
                  </button>
                ) : (
                  <p className="font-semibold">{name}</p>
                )}
                {demo && (
                  <p className="text-xs text-slate-600">Demo resource</p>
                )}
              </div>
              <a
                href={url}
                download={fileName}
                aria-label={`Download ${name}`}
                className="grid size-8 shrink-0 place-items-center rounded-md text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <Download className="size-4" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-4 text-slate-600">
          No downloadable resources for this lesson.
        </p>
      )}

      {pdf && (
        <div className="space-y-3 border-t border-slate-200 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{pdf.name}</h3>
            <a
              href={pdf.url}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium text-blue-700 hover:underline"
            >
              Open PDF in new tab
            </a>
          </div>
          <object
            key={pdf.id}
            data={pdf.url}
            type="application/pdf"
            aria-label={`PDF preview: ${pdf.name}`}
            className="h-[28rem] w-full rounded-xl border border-slate-200 bg-slate-50"
          >
            <a
              href={pdf.url}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-blue-700 underline"
            >
              Open PDF
            </a>
          </object>
        </div>
      )}
    </section>
  );
}

function CourseOutline({ modules, selectedId, completed, percent, onSelect }) {
  return (
    <aside
      className={`${panel} self-start p-5`}
      aria-labelledby="viewer-outline"
    >
      <h2 id="viewer-outline" className="text-[15px] font-semibold">
        Course Content
      </h2>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-slate-600">Your progress</span>
        <span className="font-semibold">{percent}%</span>
      </div>

      <div
        role="progressbar"
        aria-label="Your progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className="h-full rounded-full bg-blue-600"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-4 space-y-4">
        {modules.map(({ id, title, lessons }) => (
          <section key={id}>
            <h3 className="mb-2 font-semibold">{title}</h3>
            {lessons.length ? (
              <ul className="divide-y divide-slate-200">
                {lessons.map((item) => {
                  const selected = selectedId === item.id;
                  const done = completed.includes(item.id);
                  const Icon = done
                    ? Check
                    : item.type === "Video"
                      ? Play
                      : FileText;
                  const publishTime = Date.parse(item.publishAt);

                  return (
                    <li key={item.id}>
                      {item.availability === "published" ? (
                        <button
                          type="button"
                          aria-current={selected ? "true" : undefined}
                          onClick={() => onSelect(item.id)}
                          className={`flex min-h-[36px] w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[13px]! font-normal! text-blue-700 ${
                            selected ? "bg-[#ecf5fd]" : "hover:bg-slate-50"
                          }`}
                        >
                          <Icon
                            className={`size-3.5 shrink-0 ${Icon === Play ? "fill-current" : ""}`}
                            aria-hidden="true"
                          />
                          <span>{item.title}</span>
                          {done && <span className="sr-only">Completed</span>}
                        </button>
                      ) : (
                        <div className="flex gap-2 px-2.5 py-2 text-[13px]">
                          <Lock
                            className="mt-0.5 size-3.5 shrink-0 text-slate-600"
                            aria-hidden="true"
                          />
                          <div>
                            <p>{item.title}</p>
                            <p className="text-xs text-slate-600">
                              {item.availability === "scheduled" &&
                              Number.isFinite(publishTime)
                                ? `Available ${classDate.format(publishTime)}`
                                : "Unavailable"}
                            </p>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs text-slate-600">No lessons yet.</p>
            )}
          </section>
        ))}
      </div>
    </aside>
  );
}

function CourseLessons({ course, userId, preview, lessonId, onSelect }) {
  const [completed, setCompleted] = useState(() =>
    completedLessonIds(userId, course.id, preview),
  );
  const [error, setError] = useState("");

  const lessons = course.modules
    .flatMap((module) => module.lessons)
    .filter(({ availability }) => availability === "published");

  const requested = lessons.find(({ id }) => id === lessonId);
  const lesson = requested ?? lessons[0];
  const nextLesson = lesson && lessons[lessons.indexOf(lesson) + 1];

  const { files, error: materialsError } = useLessonUploads(
    userId,
    course.id,
    lesson?.id,
    preview,
  );

  const demoResources = (lesson?.resources ?? []).map(({ file, name }) => ({
    id: file,
    name,
    fileName: name,
    extension: file.split(".").pop(),
    url: assetUrl(file),
    demo: true,
  }));

  const resources = [...files, ...demoResources];
  const uploadedVideo = files.find(
    ({ extension }) => extension === "mp4" || extension === "webm",
  );

  const videoUrl =
    uploadedVideo?.url ??
    (lesson?.previewFile && !lessonVideoSource(lesson.videoUrl)
      ? assetUrl(lesson.previewFile)
      : undefined);

  const completedCount = lessons.filter(({ id }) =>
    completed.includes(id),
  ).length;
  const progress = lessons.length
    ? Math.round((completedCount / lessons.length) * 100)
    : 0;

  function markComplete() {
    setError("");

    try {
      setCompleted(
        completeStudentLesson(userId, course.id, lesson.id, preview),
      );
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  function selectLesson(id) {
    setError("");
    onSelect(id);
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2.05fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        {lessonId && !requested && (
          <p
            role="status"
            className="rounded-lg bg-amber-50 px-4 py-2 text-amber-900"
          >
            That lesson is unavailable.
          </p>
        )}

        {lesson ? (
          <>
            <section className={`${panel} p-5`} aria-labelledby="active-lesson">
              <LessonPlayer
                key={lesson.id}
                lesson={lesson}
                videoUrl={videoUrl}
              />
              <h2 id="active-lesson" className="mt-4 text-[15px] font-semibold">
                {lesson.title}
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                {lesson.duration} min
              </p>

              {lesson.description && (
                <p className="mt-3 max-w-[34rem] leading-5 text-slate-600">
                  {lesson.description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={markComplete}
                  disabled={completed.includes(lesson.id)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-3 text-xs! font-medium! text-white hover:bg-blue-700 disabled:bg-emerald-50 disabled:text-emerald-800"
                >
                  <Check className="size-3.5" aria-hidden="true" />
                  {completed.includes(lesson.id)
                    ? "Completed"
                    : "Mark complete"}
                </button>

                {nextLesson && (
                  <button
                    type="button"
                    onClick={() => selectLesson(nextLesson.id)}
                    className="inline-flex min-h-9 items-center rounded-xl border border-slate-200 px-3 text-xs! font-medium! hover:bg-slate-50"
                  >
                    Next lesson
                  </button>
                )}
              </div>

              {error && (
                <p role="alert" className="mt-3 text-red-800">
                  {error}
                </p>
              )}
            </section>

            <LessonResources
              key={lesson.id}
              resources={resources}
              error={materialsError}
            />
          </>
        ) : (
          <p className={`${panel} p-5 text-slate-600`}>
            No published lessons are available for this course.
          </p>
        )}
      </div>

      <CourseOutline
        modules={course.modules}
        selectedId={lesson?.id}
        completed={completed}
        percent={progress}
        onSelect={selectLesson}
      />
    </div>
  );
}

function DemoLessonViewer() {
  const { user, token } = useAuth();
  const userId = user?.id ?? user?.email ?? "student";
  const preview = token === "demo-jwt-student";
  const [params, setParams] = useSearchParams();

  const courses = studentLessonCourses(userId, preview);
  const courseId = params.get("courseId");
  const course = studentLessonCourse(
    userId,
    courseId ?? courses[0]?.id,
    preview,
  );

  const classId = params.get("classId");
  const session =
    course && classId
      ? readStudentLiveClasses(userId, preview).find(
          (item) =>
            item.courseId === course.id &&
            item.listKey === classId &&
            classStatus(item) !== "Completed",
        )
      : undefined;

  return (
    <div className="space-y-5 text-sm text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-600">
          {course?.title ?? "Choose a course to resume learning."}
        </p>

        {courses.length > 0 && (
          <div className="relative w-[273px] max-w-full">
            <select
              aria-label="Choose course"
              value={course?.id ?? ""}
              onChange={(event) => setParams({ courseId: event.target.value })}
              className="h-[38px] w-full appearance-none truncate rounded-lg border border-slate-200 bg-white ps-3 pe-9 text-sm! font-semibold! focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              {!course && (
                <option value="" disabled>
                  Choose an available course
                </option>
              )}
              {courses.map(({ id, title }) => (
                <option value={id} key={id}>
                  {title}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-slate-500"
            />
          </div>
        )}
      </div>

      {session?.meetingUrl && (
        <section
          className={`${panel} flex flex-wrap items-center justify-between gap-3 px-5 py-3`}
          aria-label="Live class"
        >
          <p className="font-semibold">{session.topic}</p>
          <a
            href={session.meetingUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-9 items-center gap-2 rounded-xl bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700"
          >
            <Video className="size-4" aria-hidden="true" /> Open live meeting
          </a>
        </section>
      )}

      {course ? (
        <CourseLessons
          key={`${userId}:${preview}:${course.id}`}
          course={course}
          userId={userId}
          preview={preview}
          lessonId={params.get("lessonId")}
          onSelect={(lessonId) => {
            const next = new URLSearchParams({ courseId: course.id, lessonId });
            if (session) next.set("classId", session.listKey);
            setParams(next);
          }}
        />
      ) : (
        <section className={`${panel} space-y-3 p-5`}>
          <h2 className="text-base font-semibold">
            {courseId ? "Course unavailable" : "No courses available yet"}
          </h2>
          <p className="text-slate-600">
            Choose a course with active or approved enrollment to open its
            lessons.
          </p>
          <Link
            to={cataloguePath}
            className="inline-block font-medium text-blue-700 hover:underline"
          >
            Browse the course catalogue
          </Link>
        </section>
      )}
    </div>
  );
}

export default function StudentLessonViewer() {
  const { token } = useAuth();

  return token === "demo-jwt-student" ? (
    <DemoLessonViewer />
  ) : (
    <EnrolledLessonViewer Player={LessonPlayer} />
  );
}
