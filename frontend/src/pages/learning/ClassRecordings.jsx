import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useCourseFlow from "../../hooks/useCourseFlow";
import api, { getApiErrorMessage } from "../../services/api";
import { safeMeetingUrl } from "../../services/liveClassesStore";

const panel = "space-y-3 rounded-xl border border-slate-200 bg-white p-4";
const button =
  "rounded-lg border border-slate-200 px-3 py-2 hover:bg-slate-50 disabled:opacity-50";
const input = "rounded-lg border border-slate-200 px-3 py-2";

function RecordingForm({ initial, onSubmit, busy, onCancel }) {
  function submit(event) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    const file = body.get("file");
    if (!file?.size) body.delete("file");
    if (!body.get("externalUrl")?.trim()) body.delete("externalUrl");
    onSubmit(body);
  }

  return (
    <form className={panel} onSubmit={submit}>
      <h3 className="font-semibold">
        {initial ? "Edit recording" : "Add recording"}
      </h3>
      <label className="grid gap-1">
        Title
        <input
          className={input}
          name="title"
          required
          maxLength={160}
          defaultValue={initial?.title}
        />
      </label>
      <label className="grid gap-1">
        Description
        <textarea
          className={input}
          name="description"
          maxLength={10000}
          defaultValue={initial?.description}
        />
      </label>
      <label className="grid gap-1">
        MP4 or WebM file (up to 10 MiB)
        <input name="file" type="file" accept=".mp4,.webm" />
      </label>
      <label className="grid gap-1">
        Or enter an HTTPS recording link
        <input
          className={input}
          name="externalUrl"
          type="url"
          maxLength={4000}
        />
      </label>
      {initial && (
        <p className="text-slate-600">
          Leave both fields empty to keep the current video.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button className={button} type="submit" disabled={busy}>
          Save recording
        </button>
        {initial && (
          <button
            className={button}
            type="button"
            disabled={busy}
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default function ClassRecordings({ readOnly = false }) {
  const { classId } = useParams();
  const path = `/live-classes/${encodeURIComponent(classId)}/recordings`;
  const base = (api.defaults.baseURL ?? "").replace(/\/+$/, "");
  const endpoint = (base.endsWith("/v1") ? "" : "/v1") + path;
  const { data, loading, error, reload } = useCourseFlow(path);
  const [editing, setEditing] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [player, setPlayer] = useState(null);

  useEffect(() => {
    return () => {
      if (player?.url) URL.revokeObjectURL(player.url);
    };
  }, [player]);

  async function run(task) {
    setBusy(true);
    setFeedback(null);
    try {
      await task();
    } catch (err) {
      setFeedback(getApiErrorMessage(err, "The recording request failed."));
    } finally {
      setBusy(false);
    }
  }

  function save(body) {
    run(async () => {
      const config = { headers: { "Content-Type": "multipart/form-data" } };
      if (editing) {
        await api.patch(
          `${endpoint}/${encodeURIComponent(editing.id)}`,
          body,
          config,
        );
      } else {
        await api.post(endpoint, body, config);
      }
      setEditing(null);
      setPlayer(null);
      reload();
    });
  }

  function publish(item) {
    run(async () => {
      await api.patch(`${endpoint}/${encodeURIComponent(item.id)}`, {
        visible: !item.visible,
      });
      reload();
    });
  }

  function remove(item) {
    if (!window.confirm(`Delete “${item.title}”?`)) return;

    run(async () => {
      await api.delete(`${endpoint}/${encodeURIComponent(item.id)}`);
      setEditing(null);
      setPlayer(null);
      reload();
    });
  }

  function openFile(item) {
    run(async () => {
      const { data: file } = await api.get(
        `${endpoint}/${encodeURIComponent(item.id)}/download`,
        { responseType: "blob" },
      );
      setPlayer({ url: URL.createObjectURL(file), title: item.title });
    });
  }

  const rows = data ?? [];
  const back = readOnly
    ? "/student/live-classes?view=past"
    : "/instructor/live-classes?view=past";

  return (
    <div className="space-y-4 text-sm text-slate-900">
      <Link to={back} className="text-blue-700 hover:underline">
        Back to Live Classes
      </Link>
      <h2 className="text-lg font-semibold">Class Recordings</h2>

      {loading && <p role="status">Loading recordings…</p>}
      {(error || feedback) && (
        <p role="alert" className="text-red-700">
          {error || feedback}
        </p>
      )}
      {data && !rows.length && <p>No recordings available for this class.</p>}

      {!readOnly && data && (
        <RecordingForm
          key={editing?.id ?? "new"}
          initial={editing}
          onSubmit={save}
          busy={busy}
          onCancel={() => setEditing(null)}
        />
      )}

      {player && (
        <section className={panel}>
          <h3 className="font-semibold">{player.title}</h3>
          <video className="w-full rounded-xl" controls src={player.url} />
          <button
            className={button}
            type="button"
            onClick={() => setPlayer(null)}
          >
            Close player
          </button>
        </section>
      )}

      {rows.map((item) => {
        const link = safeMeetingUrl(item.externalUrl);
        return (
          <article key={item.id} className={panel}>
            <h3 className="font-semibold">{item.title}</h3>
            {!readOnly && <p>{item.visible ? "Published" : "Private"}</p>}
            {item.description && (
              <p className="whitespace-pre-wrap">{item.description}</p>
            )}

            <div className="flex flex-wrap gap-2">
              {link && (
                <a
                  className={button}
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open recording
                </a>
              )}
              {item.fileName && (
                <button
                  type="button"
                  className={button}
                  disabled={busy}
                  onClick={() => openFile(item)}
                >
                  Watch recording
                </button>
              )}
              {!readOnly && (
                <>
                  <button
                    type="button"
                    className={button}
                    disabled={busy}
                    onClick={() => setEditing(item)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={button}
                    disabled={busy}
                    onClick={() => publish(item)}
                  >
                    {item.visible ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    className={`${button} text-red-700`}
                    disabled={busy}
                    onClick={() => remove(item)}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
