import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { quizApi } from "../../../services/assessmentService";

export default function QuizQuestionBuilder() {
  const { id } = useParams();
  const nav = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState({ questionText: "", type: "MCQ", marks: 1, options: [{ optionText: "", isCorrect: false }] });

  useEffect(() => {
    quizApi.get(id).then(res => {
      setQuiz(res.data);
      setQuestions(res.data.questions || []);
    });
  }, [id]);

  const addOption = () => setForm({ ...form, options: [...form.options, { optionText: "", isCorrect: false }] });
  const removeOption = (idx) => setForm({ ...form, options: form.options.filter((_, i) => i !== idx) });
  const updateOption = (idx, field, value) => {
    const newOpts = [...form.options];
    newOpts[idx][field] = value;
    setForm({ ...form, options: newOpts });
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!form.questionText) return alert("Question text required");
    if (form.type === "MCQ" && !form.options.some(o => o.isCorrect))
      return alert("Mark at least one option as correct");
    await quizApi.createQuestion(id, form);
    setForm({ questionText: "", type: "MCQ", marks: 1, options: [{ optionText: "", isCorrect: false }] });
    const res = await quizApi.get(id);
    setQuestions(res.data.questions);
  };

  const handleDeleteQuestion = async (qid) => {
    if (!confirm("Delete this question?")) return;
    await quizApi.deleteQuestion(qid);
    setQuestions(questions.filter(q => q.questionId !== qid));
  };

  if (!quiz) {
    return <div className="p-6 text-[#334155]">Loading quiz...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-[#334155]">Questions for: {quiz.title}</h2>
        <button onClick={() => nav("/instructor/quizzes")}
          className="h-10 px-4 bg-white border border-[#E2E8F0] text-[#334155] font-medium text-sm rounded-[6px] hover:bg-[#F8FAFC]">Back to Quizzes</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
            <h3 className="font-semibold text-[#334155] mb-4">Add New Question</h3>
            <form onSubmit={handleAddQuestion} className="flex flex-col gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#334155] mb-1">Question Text</label>
                <input required value={form.questionText} onChange={e => setForm({...form, questionText: e.target.value})}
                  className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-[13px] font-medium text-[#334155] mb-1">Type</label>
                  <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}
                    className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none">
                    <option value="MCQ">Multiple Choice</option>
                    <option value="TF">True/False</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-[13px] font-medium text-[#334155] mb-1">Marks</label>
                  <input type="number" value={form.marks} onChange={e => setForm({...form, marks: e.target.value})}
                    className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" />
                </div>
              </div>
              <div className="border-t border-[#E2E8F0] pt-4">
                <p className="text-sm font-medium text-[#334155] mb-2">Options</p>
                {form.options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2 mb-2">
                    <input type="radio" name="correct" checked={opt.isCorrect}
                      onChange={() => {
                        const newOpts = form.options.map((o, i) => ({ ...o, isCorrect: i === idx }));
                        setForm({ ...form, options: newOpts });
                      }} />
                    <input value={opt.optionText} onChange={e => updateOption(idx, 'optionText', e.target.value)}
                      className="flex-1 h-10 px-3 rounded-[6px] border border-[#CBD5E1]"
                      placeholder={`Option ${idx + 1}`} />
                    {form.options.length > 1 && (
                      <button type="button" onClick={() => removeOption(idx)}
                        className="h-10 px-3 bg-red-500 hover:bg-red-600 text-white text-xs rounded-[6px]">X</button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addOption}
                  className="mt-2 h-9 px-3 bg-white border border-[#E2E8F0] text-[#334155] text-sm rounded-[6px] hover:bg-[#F8FAFC]">
                  + Add Option
                </button>
              </div>
              <div className="flex justify-end mt-2">
                <button type="submit"
                  className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">Save Question</button>
              </div>
            </form>
          </div>
        </div>

        <div className="md:col-span-1 flex flex-col gap-4">
          {questions.map((q, idx) => (
            <div key={q.questionId} className="bg-white border border-[#E2E8F0] rounded-[10px] p-4">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold text-[#2563EB]">Q{idx + 1} ({q.marks} marks)</span>
                <button onClick={() => handleDeleteQuestion(q.questionId)}
                  className="h-6 px-2 bg-red-500 text-white text-[10px] rounded">Del</button>
              </div>
              <p className="text-sm mb-2 text-[#334155]">{q.questionText}</p>
              <ul className="text-xs text-gray-500">
                {q.options.map(o => (
                  <li key={o.optionId} className={o.isCorrect ? "text-green-600 font-semibold" : ""}>
                    {o.optionText} {o.isCorrect && "✓"}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {questions.length === 0 && (
            <p className="text-sm text-gray-500">No questions yet. Add one using the form.</p>
          )}
        </div>
      </div>
    </div>
  );
}