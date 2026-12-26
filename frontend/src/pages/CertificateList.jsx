import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import { certificateApi } from "../services/assessmentService";
import { useAuth } from "../context/AuthContext";

export default function CertificateList() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [certs, setCerts] = useState([]);
  const [verifyCode, setVerifyCode] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ studentName: "", courseName: "", grade: "A", totalMarks: 100 });
  const [preview, setPreview] = useState(null);

  const load = async () => {
    const res = await certificateApi.list();
    setCerts(res.data);
  };
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    await certificateApi.create(form);
    setForm({ studentName: "", courseName: "", grade: "A", totalMarks: 100 });
    setShowCreate(false);
    load();
  };

  const verify = async () => {
    if (!verifyCode) return;
    const res = await certificateApi.verify(verifyCode.trim());
    setVerifyResult(res.data);
  };

  const downloadPdf = (c) => {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(2);
    doc.rect(10, 10, 277, 190);
    doc.setFontSize(28);
    doc.setTextColor(37, 99, 235);
    doc.text("CERTIFICATE OF COMPLETION", 148, 50, { align: "center" });
    doc.setFontSize(16);
    doc.setTextColor(51, 65, 85);
    doc.text("This is to certify that", 148, 85, { align: "center" });
    doc.setFontSize(24);
    doc.setTextColor(15, 23, 42);
    doc.text(c.studentName, 148, 105, { align: "center" });
    doc.setFontSize(14);
    doc.setTextColor(51, 65, 85);
    doc.text("has successfully completed the course", 148, 125, { align: "center" });
    doc.setFontSize(18);
    doc.setTextColor(37, 99, 235);
    doc.text(c.courseName, 148, 140, { align: "center" });
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text(`Grade: ${c.grade || "N/A"}  •  Certificate ID: ${c.certificateCode}`, 148, 160, { align: "center" });
    doc.text(`Issued: ${new Date(c.issuedAt).toLocaleDateString()}`, 148, 175, { align: "center" });
    doc.save(`certificate-${c.certificateCode}.pdf`);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-[#334155]">Certificates</h2>
        {/* Issue button — ADMIN only */}
        {isAdmin && (
          <button onClick={() => setShowCreate(!showCreate)} className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">
            + Issue Certificate
          </button>
        )}
      </div>

      {/* Verify section — visible to all */}
      <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 mb-6">
        <h3 className="font-semibold text-[#334155] mb-3">Verify a Certificate</h3>
        <div className="flex gap-2">
          <input
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            placeholder="Enter certificate code..."
            className="flex-1 h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]"
          />
          <button onClick={verify} className="h-[42px] px-4 bg-[#2563EB] text-white rounded-[6px]">Verify</button>
        </div>
        {verifyResult && (
          <div className={`mt-3 p-3 rounded-[6px] text-sm ${verifyResult.valid ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
            {verifyResult.valid ? (
              <div>
                <p className="font-semibold">✓ Valid Certificate</p>
                <p>{verifyResult.certificate.studentName} — {verifyResult.certificate.courseName}</p>
                <p className="text-xs mt-1">Issued: {new Date(verifyResult.certificate.issuedAt).toLocaleDateString()}</p>
              </div>
            ) : (
              <p>✗ {verifyResult.message}</p>
            )}
          </div>
        )}
      </div>

      {/* Issue form — ADMIN only */}
      {isAdmin && showCreate && (
        <form onSubmit={create} className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 mb-6 flex flex-col gap-3">
          <input required placeholder="Student Name" value={form.studentName} onChange={e => setForm({...form, studentName: e.target.value})}
            className="h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
          <input required placeholder="Course Name" value={form.courseName} onChange={e => setForm({...form, courseName: e.target.value})}
            className="h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
          <div className="flex gap-3">
            <input placeholder="Grade" value={form.grade} onChange={e => setForm({...form, grade: e.target.value})}
              className="flex-1 h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
            <input type="number" placeholder="Total Marks" value={form.totalMarks} onChange={e => setForm({...form, totalMarks: e.target.value})}
              className="flex-1 h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="h-10 px-4 bg-white border rounded-[6px]">Cancel</button>
            <button type="submit" className="h-10 px-4 bg-[#2563EB] text-white rounded-[6px]">Issue</button>
          </div>
        </form>
      )}

      {/* Certificate cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {certs.map(c => (
          <div key={c.certificateId} className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-[#334155]">{c.courseName}</h3>
                <p className="text-sm text-gray-600">{c.studentName}</p>
              </div>
              <span className="px-2 py-1 bg-[#DBEAFE] text-[#2563EB] text-xs rounded font-medium">{c.grade || "—"}</span>
            </div>
            <p className="text-xs text-gray-400 mb-3">
              Code: {c.certificateCode}<br />
              Issued: {new Date(c.issuedAt).toLocaleDateString()}
            </p>
            <div className="flex gap-2">
              <button onClick={() => downloadPdf(c)} className="h-8 px-3 bg-[#2563EB] text-white text-xs rounded-[6px]">Download PDF</button>
              <button onClick={() => setPreview(c)} className="h-8 px-3 bg-white border border-[#E2E8F0] text-[#334155] text-xs rounded-[6px]">Preview</button>
              {/* Delete — ADMIN only */}
              {isAdmin && (
                <button onClick={async () => { if (confirm("Delete?")) { await certificateApi.remove(c.certificateId); load(); } }} className="h-8 px-3 bg-red-500 text-white text-xs rounded-[6px]">Delete</button>
              )}
            </div>
          </div>
        ))}
        {certs.length === 0 && <p className="col-span-2 text-center text-gray-500 py-8">No certificates issued yet.</p>}
      </div>

      {preview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setPreview(null)}>
          <div className="bg-white rounded-[10px] p-8 max-w-2xl w-full text-center" onClick={e => e.stopPropagation()}>
            <div className="border-4 border-[#2563EB] rounded-[8px] p-8">
              <h2 className="text-3xl font-bold text-[#2563EB] mb-4">CERTIFICATE</h2>
              <p className="text-sm text-gray-600 mb-2">This is to certify that</p>
              <p className="text-2xl font-semibold text-[#0F172A] mb-3">{preview.studentName}</p>
              <p className="text-sm text-gray-600 mb-2">has completed</p>
              <p className="text-xl font-semibold text-[#2563EB] mb-4">{preview.courseName}</p>
              <p className="text-xs text-gray-500">Grade: {preview.grade} • Code: {preview.certificateCode}</p>
            </div>
            <button onClick={() => setPreview(null)} className="mt-4 h-10 px-4 bg-[#2563EB] text-white rounded-[6px]">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}