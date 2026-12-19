import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckSquare, FileText, Laptop, Upload, Video } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { courseContentUrl, readCourseContent } from '../../services/courseContentStore';
import {
  materialFileSize, materialFileType, materialFormats, materialsUrl, readMaterials, saveMaterial,
} from '../../services/learningMaterialsStore';

const panel = 'rounded-xl border border-slate-200 bg-white';
const field = 'mt-1.5 block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-blue-600';
const secondary = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-50';
const iconBox = 'grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700';
const typeIcons = { document: FileText, video: Video };

function RequiredMark() {
  return <span className="ml-0.5 text-red-700" aria-hidden="true">*</span>;
}

function CourseContext({ course, module, lesson }) {
  return (
    <section className={`${panel} p-5`}>
      <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
        <span className={iconBox}><Laptop className="size-5" aria-hidden="true" /></span>
        <div>
          <h3 className="text-base font-semibold">Course context</h3>
          <p className="text-xs text-slate-600">{course.title}</p>
        </div>
      </div>
      <dl className="mt-4 space-y-3">
        <div><dt className="text-xs text-slate-600">Module</dt><dd className="mt-1 font-semibold">{module?.title ?? 'Select a module'}</dd></div>
        <div><dt className="text-xs text-slate-600">Attached lesson</dt><dd className="mt-1 font-semibold">{lesson?.title ?? 'Select a lesson'}</dd></div>
      </dl>
    </section>
  );
}

function FileDetails({ fileName, size }) {
  if (!fileName) return null;
  return (
    <section className={`${panel} p-5`}>
      <h3 className="mb-3 text-base font-semibold">File information</h3>
      <dl className="divide-y divide-slate-200">
        <div className="flex justify-between gap-2 py-2.5"><dt className="text-slate-600">File type</dt><dd className="font-semibold">{materialFileType(fileName)}</dd></div>
        <div className="flex justify-between gap-2 pt-2.5"><dt className="text-slate-600">File size</dt><dd className="font-semibold">{materialFileSize(size)}</dd></div>
      </dl>
    </section>
  );
}

function SupportedFormats() {
  return (
    <section className={`${panel} p-5`}>
      <h3 className="mb-4 text-base font-semibold">Supported formats</h3>
      <ul className="space-y-3">
        {Object.entries(materialFormats).map(([type, format]) => {
          const Icon = typeIcons[type];
          return (
            <li key={type} className="flex items-center gap-3">
              <span className={iconBox}><Icon className="size-4" aria-hidden="true" /></span>
              <div>
                <p className="font-semibold">{format.label}s</p>
                <p className="text-xs text-slate-600">{type === 'document' ? 'PDF, Word and PowerPoint' : 'MP4 and WebM'}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function MaterialFilePicker({ material, type, file, onSelect }) {
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);
  const selectedName = file?.name ?? material?.fileName;
  const size = file?.size ?? material?.size;
  const Icon = selectedName ? typeIcons[type] : Upload;
  const allowed = materialFormats[type].extensions;

  return (
    <div>
      <p className="mb-1.5 font-semibold">{material ? 'Current file' : 'File'} {!material && <RequiredMark />}</p>
      <div
        className={`rounded-xl border bg-slate-50 p-4 ${material ? 'border-slate-200' : 'border-2 border-dashed border-slate-300'} ${dragging ? 'border-blue-500 bg-blue-50' : ''}`}
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          onSelect(event.dataTransfer.files[0]);
        }}
      >
        <input ref={input} type="file" hidden accept={allowed.map((extension) => `.${extension.toLowerCase()}`).join(',')}
          onChange={(event) => {
            onSelect(event.target.files[0]);
            event.target.value = '';
          }} />
        <div className={`flex flex-wrap gap-4 ${material ? 'items-start' : 'items-center justify-between'}`}>
          <div className="flex min-w-0 items-center gap-3">
            <span className={iconBox}><Icon className="size-4" aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="font-semibold break-words">{selectedName || `Drag a ${materialFormats[type].label.toLowerCase()} here`}</p>
              <p className="mt-0.5 text-xs text-slate-600">{selectedName ? `${materialFileType(selectedName)} · ${materialFileSize(size)}` : allowed.join(', ')}</p>
            </div>
          </div>
          <button type="button" className={secondary} onClick={() => input.current.click()}>
            {selectedName ? <><Upload className="size-4" aria-hidden="true" /> Replace file</> : 'Browse files'}
          </button>
        </div>
      </div>
      {material && <p className="mt-1.5 text-xs text-slate-600">Choose a replacement only if you want to change the attached file.</p>}
    </div>
  );
}

function MaterialEditor({ course, material, userId }) {
  const navigate = useNavigate();
  const originalModule = course.modules.find(({ lessons }) => lessons.some(({ id }) => id === material?.lessonId))
    ?? course.modules.find(({ lessons }) => lessons.length);
  const [moduleId, setModuleId] = useState(originalModule?.id ?? '');
  const [lessonId, setLessonId] = useState(material?.lessonId ?? originalModule?.lessons[0]?.id ?? '');
  const [type, setType] = useState(material?.type ?? 'document');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const module = course.modules.find(({ id }) => id === moduleId);
  const lesson = module?.lessons.find(({ id }) => id === lessonId);
  const back = materialsUrl(course.id);

  function selectFile(nextFile) {
    if (!nextFile) return;
    if (!materialFormats[type].extensions.includes(materialFileType(nextFile.name)) || !nextFile.size) {
      setError(`Choose a non-empty file in one of these formats: ${materialFormats[type].extensions.join(', ')}.`);
      return;
    }
    setFile(nextFile);
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const title = form.get('title').trim();
    if (!lesson || !title || (!file && !material)) {
      setError('Select a lesson, enter a title, and attach a file.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const attachment = file
        ? { file, fileName: file.name, size: file.size, sampleFile: undefined }
        : {};
      const id = material?.id ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), (value) => value.toString(16).padStart(8, '0')).join('');
      await saveMaterial(userId, {
        ...material,
        id,
        courseId: course.id,
        lessonId: lesson.id,
        title,
        description: form.get('description').trim(),
        type,
        ...attachment,
      });
      navigate(back, { state: { message: material ? 'Material updated.' : 'Material uploaded.' } });
    } catch {
      setError('Could not save the material in this browser. Check available storage and try again.');
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 text-sm text-slate-900 xl:px-2">
      <div>
        <Link to={back} className="inline-flex items-center gap-2 font-medium text-blue-700 hover:underline"><ArrowLeft className="size-4" aria-hidden="true" /> Back to Learning Materials</Link>
        <p className="mt-4 text-slate-600">{material ? 'Update the details, change the attached lesson, or replace the file.' : 'Upload a document or video and attach it to a lesson.'}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)]">
        <form onSubmit={submit} className={panel} aria-label="Material details">
          <h2 className="border-b border-slate-200 px-6 py-4 text-base font-semibold">Material details</h2>
          <fieldset className="space-y-5 p-6" disabled={saving}>
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}
            <div className="grid gap-4 md:grid-cols-2">
              <label className="font-semibold">
                Module <RequiredMark />
                <select className={field} value={moduleId} required onChange={(event) => {
                  const id = event.target.value;
                  setModuleId(id);
                  setLessonId(course.modules.find((item) => item.id === id)?.lessons[0]?.id ?? '');
                }}>
                  {!moduleId && <option value="">Select a module</option>}
                  {course.modules.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
                </select>
              </label>
              <label className="font-semibold">
                Lesson <RequiredMark />
                <select className={field} value={lesson?.id ?? ''} required disabled={!module?.lessons.length}
                  onChange={(event) => setLessonId(event.target.value)}>
                  {!lesson && <option value="">{module?.lessons.length ? 'Select a lesson' : 'No lessons available'}</option>}
                  {module?.lessons.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
                </select>
              </label>
            </div>
            {!lesson && <p className="text-sm text-slate-600">Select a module with a lesson or <Link className="font-medium text-blue-700 hover:underline" to={courseContentUrl(course.id)}>manage course content</Link>.</p>}

            <label className="block font-semibold">
              Material title <RequiredMark />
              <input name="title" className={field} required maxLength={120} defaultValue={material?.title} placeholder="e.g. How the Web Works — Lesson Notes" />
            </label>
            <label className="block font-semibold">
              Description (optional)
              <textarea name="description" className={field} rows={3} defaultValue={material?.description} placeholder="Add a short description to help students identify this resource." />
            </label>

            {!material && (
              <fieldset>
                <legend className="mb-1.5 font-semibold">Material type <RequiredMark /></legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {Object.entries(materialFormats).map(([value, format]) => {
                    const Icon = typeIcons[value];
                    return (
                      <label key={value} className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 ${type === value ? 'border-blue-600 bg-blue-50 font-semibold text-blue-700' : 'border-slate-300'}`}>
                        <input className="size-4 accent-blue-600" name="type" type="radio" value={value} checked={type === value} onChange={() => { setType(value); setFile(null); setError(''); }} />
                        <Icon className="size-4" aria-hidden="true" /> {format.label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <MaterialFilePicker material={material} type={type} file={file} onSelect={selectFile} />
          </fieldset>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
            <Link className={secondary} to={back}>Cancel</Link>
            <button type="submit" disabled={saving || !lesson} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
              {material ? <CheckSquare className="size-4" aria-hidden="true" /> : <Upload className="size-4" aria-hidden="true" />}
              {saving ? 'Saving…' : material ? 'Save changes' : 'Upload material'}
            </button>
          </div>
        </form>

        <aside className="space-y-6">
          <CourseContext course={course} module={module} lesson={lesson} />
          {material ? <FileDetails fileName={file?.name ?? material.fileName} size={file?.size ?? material.size} /> : <SupportedFormats />}
        </aside>
      </div>
    </div>
  );
}

function ExistingMaterialEditor({ materialId, userId, courses, fallbackCourse }) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    let current = true;
    readMaterials(userId).then((materials) => {
      if (current) setResult({ material: materials.find(({ id }) => id === materialId) });
    }).catch(() => {
      if (current) setResult({ error: 'Could not open this material in the browser.' });
    });
    return () => { current = false; };
  }, [materialId, userId]);

  if (!result) return <p role="status" className="text-slate-600">Loading material…</p>;
  const material = result.material;
  const course = courses.find(({ id }) => id === material?.courseId);
  if (!material || !course) {
    return (
      <section className={`${panel} space-y-3 p-5 text-slate-900`}>
        <p role="alert">{result.error ?? 'This material is unavailable.'}</p>
        <Link className="font-medium text-blue-700 hover:underline" to={materialsUrl(fallbackCourse.id)}>Back to Learning Materials</Link>
      </section>
    );
  }
  return <MaterialEditor course={course} material={material} userId={userId} />;
}

export default function LearningMaterialForm() {
  const { user } = useAuth();
  const userId = user?.id ?? user?.email ?? 'instructor';
  const [params] = useSearchParams();
  const { materialId } = useParams();
  const courses = readCourseContent(userId);
  const course = courses.find(({ id }) => id === params.get('courseId')) ?? courses[0];
  if (materialId) {
    return <ExistingMaterialEditor key={`${userId}:${materialId}`} materialId={materialId} userId={userId} courses={courses} fallbackCourse={course} />;
  }
  return <MaterialEditor key={`${userId}:${course.id}`} course={course} userId={userId} />;
}
