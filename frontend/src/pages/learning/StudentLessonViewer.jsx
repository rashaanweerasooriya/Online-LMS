import { useState } from 'react';
import { Check, Download, FileText, Lock, Play } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cataloguePath } from '../../services/studentCatalogueStore';
import {
  completeStudentLesson, completedLessonIds, studentLessonCourse, studentLessonCourses,
} from '../../services/studentLessonStore';

const panel = 'overflow-hidden rounded-2xl border border-slate-200 bg-white';
const classDate = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', day: 'numeric', month: 'short' });
const assetUrl = (file) => `${import.meta.env.BASE_URL}demo-materials/${file}`;

function LessonPlayer({ lesson }) {
  const [playing, setPlaying] = useState(false);

  if (lesson.previewFile) {
    return playing ? (
      <video className="aspect-video w-full rounded-xl bg-slate-950" controls autoPlay playsInline
        aria-label={`Lesson preview: ${lesson.title}`} src={assetUrl(lesson.previewFile)} />
    ) : (
      <button type="button" onClick={() => setPlaying(true)}
        className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-xl bg-linear-to-br from-slate-950 via-blue-950 to-slate-950 text-sm text-blue-100 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
        <span className="grid size-14 place-items-center rounded-full border border-white/25 bg-white/10">
          <Play className="size-5 fill-current" aria-hidden="true" />
        </span>
        Play lesson preview
      </button>
    );
  }

  if (lesson.type === 'Video') {
    return <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">No video preview is available for this lesson.</p>;
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
      <h3 className="flex items-center gap-2 font-semibold"><FileText className="size-4 text-blue-700" aria-hidden="true" /> Reading lesson</h3>
      {lesson.reading?.length ? (
        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-6 text-slate-700">
          {lesson.reading.map((step) => <li key={step}>{step}</li>)}
        </ol>
      ) : <p className="mt-3 text-slate-600">No reading notes are available for this lesson.</p>}
    </div>
  );
}

function LessonResources({ resources = [] }) {
  return (
    <section className={panel} aria-labelledby="lesson-resources">
      <header className="border-b border-slate-200 px-5 py-4">
        <h2 id="lesson-resources" className="text-[15px] font-semibold">Lesson Resources</h2>
        <p className="mt-1 text-xs text-slate-600">{resources.length} downloadable {resources.length === 1 ? 'file' : 'files'}</p>
      </header>
      {resources.length ? (
        <ul className="divide-y divide-slate-200">
          {resources.map(({ file, name }) => (
            <li key={file}>
              <a href={assetUrl(file)} download={name} aria-label={`Download ${name}`}
                className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
                  <FileText className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold break-words">{name}</span>
                  <span className="block text-xs text-slate-600">Demo resource</span>
                </span>
                <Download className="size-4 shrink-0 text-slate-600" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      ) : <p className="px-5 py-4 text-slate-600">No downloadable resources for this lesson.</p>}
    </section>
  );
}

function CourseOutline({ modules, selectedId, completed, percent, onSelect }) {
  return (
    <aside className={`${panel} self-start p-5`} aria-labelledby="viewer-outline">
      <h2 id="viewer-outline" className="text-[15px] font-semibold">Course Content</h2>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-slate-600">Your progress</span>
        <span className="font-semibold">{percent}%</span>
      </div>
      <div role="progressbar" aria-label="Your progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
        className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-blue-600" style={{ width: `${percent}%` }} />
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
                  const Icon = done ? Check : item.type === 'Video' ? Play : FileText;
                  const publishTime = Date.parse(item.publishAt);
                  return (
                    <li key={item.id}>
                      {item.availability === 'published' ? (
                        <button type="button" aria-current={selected ? 'true' : undefined} onClick={() => onSelect(item.id)}
                          className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] font-medium text-blue-700 ${selected ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                          <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                          <span>{item.title}</span>
                          {done && <span className="sr-only">Completed</span>}
                        </button>
                      ) : (
                        <div className="flex gap-2 px-2.5 py-2 text-[13px]">
                          <Lock className="mt-0.5 size-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                          <div>
                            <p>{item.title}</p>
                            <p className="text-xs text-slate-600">
                              {item.availability === 'scheduled' && Number.isFinite(publishTime)
                                ? `Available ${classDate.format(publishTime)}` : 'Unavailable'}
                            </p>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : <p className="text-xs text-slate-600">No lessons yet.</p>}
          </section>
        ))}
      </div>
    </aside>
  );
}

function CourseLessons({ course, userId, preview, lessonId, onSelect }) {
  const [completed, setCompleted] = useState(() => completedLessonIds(userId, course.id, preview));
  const [error, setError] = useState('');
  const lessons = course.modules.flatMap((module) => module.lessons).filter(({ availability }) => availability === 'published');
  const [initialLessonId] = useState(() => lessons.find(({ id }) => !completed.includes(id))?.id);
  const requested = lessons.find(({ id }) => id === lessonId);
  const lesson = requested ?? lessons.find(({ id }) => id === initialLessonId) ?? lessons[0];
  const nextLesson = lesson && lessons[lessons.indexOf(lesson) + 1];
  const progress = lessons.length ? Math.round(lessons.filter(({ id }) => completed.includes(id)).length / lessons.length * 100) : 0;

  function markComplete() {
    setError('');
    try {
      setCompleted(completeStudentLesson(userId, course.id, lesson.id, preview));
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  function selectLesson(id) {
    setError('');
    onSelect(id);
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2.05fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        {lessonId && !requested && <p role="status" className="rounded-lg bg-amber-50 px-4 py-2 text-amber-900">That lesson is unavailable.</p>}
        {lesson ? (
          <>
            <section className={`${panel} p-5`} aria-labelledby="active-lesson">
              <LessonPlayer key={lesson.id} lesson={lesson} />
              <h2 id="active-lesson" className="mt-4 text-[15px] font-semibold">{lesson.title}</h2>
              <p className="mt-1 text-xs text-slate-600">{lesson.duration} min</p>
              {lesson.description && <p className="mt-3 max-w-xl leading-5 text-slate-600">{lesson.description}</p>}
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={markComplete} disabled={completed.includes(lesson.id)}
                  className="inline-flex min-h-9 items-center gap-2 rounded-xl bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700 disabled:bg-emerald-50 disabled:text-emerald-800">
                  <Check className="size-4" aria-hidden="true" />
                  {completed.includes(lesson.id) ? 'Completed' : 'Mark complete'}
                </button>
                {nextLesson && (
                  <button type="button" onClick={() => selectLesson(nextLesson.id)}
                    className="inline-flex min-h-9 items-center rounded-xl border border-slate-200 px-3 text-xs font-medium hover:bg-slate-50">
                    Next lesson
                  </button>
                )}
              </div>
              {error && <p role="alert" className="mt-3 text-red-800">{error}</p>}
            </section>
            <LessonResources resources={lesson.resources} />
          </>
        ) : <p className={`${panel} p-5 text-slate-600`}>No published lessons are available for this course.</p>}
      </div>
      <CourseOutline modules={course.modules} selectedId={lesson?.id} completed={completed} percent={progress} onSelect={selectLesson} />
    </div>
  );
}

export default function StudentLessonViewer() {
  const { user, token } = useAuth();
  const userId = user?.id ?? user?.email ?? 'student';
  const preview = token === 'demo-jwt-student';
  const [params, setParams] = useSearchParams();
  const courses = studentLessonCourses(userId, preview);
  const courseId = params.get('courseId');
  const course = studentLessonCourse(userId, courseId ?? courses[0]?.id, preview);

  return (
    <div className="space-y-5 text-sm text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-600">{course?.title ?? 'Choose a course to resume learning.'}</p>
        {courses.length > 0 && (
          <select aria-label="Choose course" value={course?.id ?? ''} onChange={(event) => setParams({ courseId: event.target.value })}
            className="h-10 max-w-full rounded-lg border border-slate-200 bg-white px-3 font-semibold focus-visible:outline-2 focus-visible:outline-blue-600">
            {!course && <option value="" disabled>Choose an available course</option>}
            {courses.map(({ id, title }) => <option value={id} key={id}>{title}</option>)}
          </select>
        )}
      </div>
      {course ? (
        <CourseLessons key={`${userId}:${preview}:${course.id}`} course={course} userId={userId} preview={preview}
          lessonId={params.get('lessonId')} onSelect={(lessonId) => setParams({ courseId: course.id, lessonId })} />
      ) : (
        <section className={`${panel} space-y-3 p-5`}>
          <h2 className="text-base font-semibold">{courseId ? 'Course unavailable' : 'No courses available yet'}</h2>
          <p className="text-slate-600">Choose a course with active or approved enrollment to open its lessons.</p>
          <Link to={cataloguePath} className="inline-block font-medium text-blue-700 hover:underline">Browse the course catalogue</Link>
        </section>
      )}
    </div>
  );
}
