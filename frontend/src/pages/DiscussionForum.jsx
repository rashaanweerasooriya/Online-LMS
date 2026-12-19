import { useEffect, useState } from "react";
import { discussionApi } from "../services/assessmentService";

export default function DiscussionForum() {
  const [topics, setTopics] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [topicComments, setTopicComments] = useState([]);
  const [newTopic, setNewTopic] = useState({ title: "", content: "" });
  const [newComment, setNewComment] = useState("");
  const [showNew, setShowNew] = useState(false);

  const load = async () => {
    const res = await discussionApi.listTopics({ search: search || undefined });
    setTopics(res.data);
  };

  useEffect(() => { load(); }, [search]);

  const openTopic = async (id) => {
    const res = await discussionApi.getTopic(id);
    setSelected(res.data);
    setTopicComments(res.data.comments || []);
  };

  const createTopic = async (e) => {
    e.preventDefault();
    await discussionApi.createTopic({ ...newTopic, authorName: "Current User" });
    setNewTopic({ title: "", content: "" });
    setShowNew(false);
    load();
  };

  const deleteTopic = async (id) => {
    if (!confirm("Delete this topic and all its comments?")) return;
    await discussionApi.deleteTopic(id);
    if (selected?.topicId === id) setSelected(null);
    load();
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    await discussionApi.addComment(selected.topicId, { content: newComment, authorName: "Current User" });
    setNewComment("");
    openTopic(selected.topicId);
  };

  const deleteComment = async (cid) => {
    if (!confirm("Delete comment?")) return;
    await discussionApi.deleteComment(cid);
    openTopic(selected.topicId);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-[#334155]">Discussion Forum</h2>
        <button onClick={() => setShowNew(!showNew)} className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">
          + New Topic
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search topics..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md h-[40px] px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
        />
      </div>

      {showNew && (
        <form onSubmit={createTopic} className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 mb-6 flex flex-col gap-3">
          <input required placeholder="Topic title" value={newTopic.title} onChange={e => setNewTopic({...newTopic, title: e.target.value})}
            className="h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
          <textarea placeholder="Describe your topic..." value={newTopic.content} onChange={e => setNewTopic({...newTopic, content: e.target.value})}
            className="px-3 py-2 rounded-[6px] border border-[#CBD5E1] h-24" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNew(false)} className="h-10 px-4 bg-white border border-[#E2E8F0] rounded-[6px]">Cancel</button>
            <button type="submit" className="h-10 px-4 bg-[#2563EB] text-white rounded-[6px]">Create Topic</button>
          </div>
        </form>
      )}

      {!selected && (
        <div className="space-y-3">
          {topics.map(t => (
            <div key={t.topicId} className="bg-white border border-[#E2E8F0] rounded-[10px] p-4 flex justify-between items-start hover:bg-[#F8FAFC] cursor-pointer" onClick={() => openTopic(t.topicId)}>
              <div className="flex-1">
                <h3 className="font-semibold text-[#334155]">{t.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{t.content?.slice(0, 120)}...</p>
                <p className="text-xs text-gray-400 mt-2">
                  By {t.authorName} â€¢ {new Date(t.createdAt).toLocaleString()} â€¢ {t._count?.comments || 0} comments
                </p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); deleteTopic(t.topicId); }} className="h-8 px-3 bg-red-500 text-white text-xs rounded-[6px] ml-3">
                Delete
              </button>
            </div>
          ))}
          {topics.length === 0 && <p className="text-center text-gray-500 py-8">No topics yet. Start one!</p>}
        </div>
      )}

      {selected && (
        <div>
          <button onClick={() => setSelected(null)} className="mb-4 h-9 px-3 bg-white border border-[#E2E8F0] text-[#334155] text-sm rounded-[6px]">â† Back to Topics</button>
          <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 mb-6">
            <h3 className="text-xl font-semibold text-[#334155] mb-2">{selected.title}</h3>
            <p className="text-sm text-gray-600 mb-3">{selected.content}</p>
            <p className="text-xs text-gray-400">By {selected.authorName} â€¢ {new Date(selected.createdAt).toLocaleString()}</p>
          </div>

          <div className="space-y-3 mb-6">
            {topicComments.map(c => (
              <div key={c.commentId} className="bg-white border border-[#E2E8F0] rounded-[10px] p-4">
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{c.content}</p>
                    <p className="text-xs text-gray-400 mt-1">{c.authorName} â€¢ {new Date(c.createdAt).toLocaleString()}</p>
                  </div>
                  <button onClick={() => deleteComment(c.commentId)} className="h-7 px-2 bg-red-500 text-white text-xs rounded ml-2">Delete</button>
                </div>
              </div>
            ))}
            {topicComments.length === 0 && <p className="text-sm text-gray-500">No comments yet.</p>}
          </div>

          <form onSubmit={addComment} className="bg-white border border-[#E2E8F0] rounded-[10px] p-4 flex gap-2">
            <input required value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Add a comment..."
              className="flex-1 h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
            <button type="submit" className="h-[42px] px-4 bg-[#2563EB] text-white rounded-[6px]">Post</button>
          </form>
        </div>
      )}
    </div>
  );
}