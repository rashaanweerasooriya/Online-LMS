import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Image as ImageIcon, ChevronDown, X } from "lucide-react";
import courseService, {
  COURSE_CATEGORIES,
  DIFFICULTY_LEVELS,
  LANGUAGE_OPTIONS,
  ORGANIZATION_OPTIONS,
} from "../../services/courseService";
import useCourseFlow from "../../hooks/useCourseFlow";

export default function CreateCourse() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: "",
    organization: ORGANIZATION_OPTIONS[0],
    category: COURSE_CATEGORIES[0],
    level: "Intermediate",
    duration: "",
    language: "English",
    description: "",
    enrollmentType: "Paid",
    fee: "25000",
    instructors: [],
    publishImmediately: true,
    thumbnailUrl: "",
  });

  const [instructorQuery, setInstructorQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [errors, setErrors] = useState({});
  const [thumbError, setThumbError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const instructorList = useCourseFlow(
    "/admin/users?role=INSTRUCTOR&status=ACTIVE&limit=100",
  );
  const availableInstructors = instructorList.data?.users ?? [];

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleThumbnailUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setThumbError("Please select a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setThumbError("Thumbnail must be smaller than 3MB.");
      return;
    }

    setThumbError("");
    const reader = new FileReader();
    reader.onloadend = () => handleChange("thumbnailUrl", reader.result);
    reader.readAsDataURL(file);
  };

  const filteredSuggestions = availableInstructors.filter(
    (inst) =>
      !formData.instructors.some((selected) => selected.id === inst.id) &&
      inst.name.toLowerCase().includes(instructorQuery.trim().toLowerCase()),
  );

  const handleAddInstructor = (inst) => {
    handleChange("instructors", [inst]);
    setInstructorQuery("");
    setShowSuggestions(false);
  };

  const handleRemoveInstructor = (id) => {
    handleChange(
      "instructors",
      formData.instructors.filter((inst) => inst.id !== id),
    );
  };

  const validate = () => {
    const next = {};
    if (!formData.title.trim()) next.title = "Course title is required.";
    if (!formData.duration.trim())
      next.duration = "Course duration is required.";
    if (!formData.description.trim()) {
      next.description = "Course description is required.";
    }
    if (
      formData.enrollmentType === "Paid" &&
      (!formData.fee || Number(formData.fee) <= 0)
    ) {
      next.fee = "Enter a valid course fee in LKR.";
    }
    if (formData.instructors.length === 0) {
      next.instructors = "Select an instructor.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitCourse = async (publishFlag) => {
    if (!validate()) return;
    try {
      setSubmitting(true);
      await courseService.createCourse({
        ...formData,
        publishImmediately: publishFlag,
      });
      navigate("/admin/courses");
    } catch (err) {
      setErrors({ form: err?.message || "Failed to create course." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/admin/courses"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Course List
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          Create New Course
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Define course metadata, thumbnail, pricing model, and assign an
          authorized instructor.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitCourse(formData.publishImmediately);
        }}
        className="max-w-4xl space-y-6 rounded-xl border border-slate-200 bg-white p-6"
      >
        {errors.form && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errors.form}
          </div>
        )}

        {/* Course Thumbnail */}
        <section>
          <h2 className="text-sm font-semibold text-slate-900">
            Course Thumbnail
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-5 border-b border-slate-100 pb-6">
            {formData.thumbnailUrl ? (
              <img
                src={formData.thumbnailUrl}
                alt="Course cover preview"
                className="h-24 w-40 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-24 w-40 flex-col items-center justify-center rounded-xl border border-dashed border-blue-400 bg-blue-50 text-blue-600">
                <ImageIcon className="h-5 w-5" />
                <span className="mt-1 text-[11px] font-medium">
                  16:9 Cover Image
                </span>
              </div>
            )}

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleThumbnailUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Upload Thumbnail
              </button>
              <p className="mt-1.5 text-xs text-slate-400">
                Recommended 1280×720px (16:9). JPG, PNG, or WebP up to 3MB.
              </p>
              {thumbError && (
                <p className="mt-1 text-xs text-red-600">{thumbError}</p>
              )}
            </div>
          </div>
        </section>

        {/* Basic Course Details */}
        <section className="space-y-4 border-b border-slate-100 pb-6">
          <h2 className="text-sm font-semibold text-slate-900">
            Basic Course Details
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Course Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="e.g. Full-Stack React & Node.js Development"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Organization <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.organization}
                  onChange={(e) => handleChange("organization", e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {ORGANIZATION_OPTIONS.map((org) => (
                    <option key={org} value={org}>
                      {org}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Course Category <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.category}
                  onChange={(e) => handleChange("category", e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {COURSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Difficulty Level <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.level}
                  onChange={(e) => handleChange("level", e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {DIFFICULTY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Duration <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => handleChange("duration", e.target.value)}
                placeholder="e.g. 12 Weeks / 48 Hours"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              {errors.duration && (
                <p className="mt-1 text-xs text-red-600">{errors.duration}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Language
              </label>
              <div className="relative">
                <select
                  value={formData.language}
                  onChange={(e) => handleChange("language", e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Course Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Describe learning outcomes, syllabus overview, and prerequisites..."
              className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>
        </section>

        {/* Enrollment Pricing & Instructor Assignment */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Enrollment Pricing &amp; Instructor Assignment
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Enrollment Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    handleChange("enrollmentType", "Free");
                    handleChange("fee", "0");
                  }}
                  className={`h-10 rounded-lg border text-sm font-medium transition ${
                    formData.enrollmentType === "Free"
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Free Enrollment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleChange("enrollmentType", "Paid");
                    if (formData.fee === "0") handleChange("fee", "25000");
                  }}
                  className={`h-10 rounded-lg border text-sm font-medium transition ${
                    formData.enrollmentType === "Paid"
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Paid Enrollment
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Course Fee (LKR) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                disabled={formData.enrollmentType === "Free"}
                value={formData.enrollmentType === "Free" ? "0" : formData.fee}
                onChange={(e) => handleChange("fee", e.target.value)}
                placeholder="25000"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 disabled:bg-slate-50 disabled:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              {errors.fee && (
                <p className="mt-1 text-xs text-red-600">{errors.fee}</p>
              )}
            </div>
          </div>

          {/* Instructor Assignment */}
          <div className="relative">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Assign Instructor <span className="text-red-500">*</span>
            </label>

            <div className="flex min-h-11 flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 focus-within:border-blue-500">
              {formData.instructors.map((inst) => (
                <span
                  key={inst.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                >
                  {inst.name}
                  <button
                    type="button"
                    onClick={() => handleRemoveInstructor(inst.id)}
                    aria-label={`Remove ${inst.name}`}
                    className="rounded-full hover:text-blue-900"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}

              <input
                type="text"
                value={instructorQuery}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                onChange={(e) => {
                  setInstructorQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="+ Type instructor name to assign..."
                className="min-w-[200px] flex-1 border-none bg-transparent text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                {filteredSuggestions.map((inst) => (
                  <button
                    key={inst.id}
                    type="button"
                    onMouseDown={() => handleAddInstructor(inst)}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-blue-50"
                  >
                    <span className="font-medium text-slate-800">
                      {inst.name}
                    </span>
                    <span className="text-slate-400">{inst.qualification}</span>
                  </button>
                ))}
              </div>
            )}

            {instructorList.loading && (
              <p role="status" className="mt-1 text-xs text-slate-500">
                Loading instructors…
              </p>
            )}
            {instructorList.error && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {instructorList.error}
              </p>
            )}
            {showSuggestions &&
              !instructorList.loading &&
              !instructorList.error &&
              filteredSuggestions.length === 0 &&
              formData.instructors.length === 0 && (
                <p className="mt-1 text-xs text-slate-500">
                  No matching active instructors.
                </p>
              )}
            {errors.instructors && (
              <p className="mt-1 text-xs text-red-600">{errors.instructors}</p>
            )}
          </div>
        </section>

        {/* Publish Immediately Toggle */}
        <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Publish Course Immediately
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Make this course visible in the student course catalogue right
              after creation.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={formData.publishImmediately}
            onClick={() =>
              handleChange("publishImmediately", !formData.publishImmediately)
            }
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
              formData.publishImmediately ? "bg-blue-600" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                formData.publishImmediately ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {/* Footer Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitCourse(false)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Save as Draft
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create Course"}
          </button>
        </div>
      </form>
    </div>
  );
}
