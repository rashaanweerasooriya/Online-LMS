import api from "./api";

export const quizApi = {
  list: () => api.get("/quizzes"),
  get: (id) => api.get(`/quizzes/${id}`),
  create: (data) => api.post("/quizzes", data),
  update: (id, data) => api.put(`/quizzes/${id}`, data),
  remove: (id) => api.delete(`/quizzes/${id}`),
  togglePublish: (id) => api.patch(`/quizzes/${id}/publish`),
  listQuestions: (quizId) => api.get(`/quizzes/${quizId}/questions`),
  createQuestion: (quizId, data) => api.post(`/quizzes/${quizId}/questions`, data),
  updateQuestion: (id, data) => api.put(`/questions/${id}`, data),
  deleteQuestion: (id) => api.delete(`/questions/${id}`),
};

export const assignmentApi = {
  list: () => api.get("/assignments"),
  get: (id) => api.get(`/assignments/${id}`),
  create: (data) => api.post("/assignments", data),
  update: (id, data) => api.put(`/assignments/${id}`, data),
  remove: (id) => api.delete(`/assignments/${id}`),
  togglePublish: (id) => api.patch(`/assignments/${id}/publish`),
  listSubmissions: (id) => api.get(`/assignments/${id}/submissions`),
  submit: (id, data) => api.post(`/assignments/${id}/submissions`, data),
  evaluate: (subId, data) => api.put(`/submissions/${subId}/evaluate`, data),
  studentSubmissions: (studentId) => api.get(`/submissions/student/${studentId}`),
  progress: (studentId) => api.get(`/students/${studentId}/progress`),
};
export const notificationApi = {
  list: (type) => api.get(`/notifications${type && type !== 'ALL' ? `?type=${type}` : ''}`),
  unreadCount: () => api.get('/notifications/unread/count'),
  create: (data) => api.post('/notifications', data),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  remove: (id) => api.delete(`/notifications/${id}`),
};

export const announcementApi = {
  list: (params = {}) => {
    const q = new URLSearchParams();
    if (params.courseId) q.append("courseId", params.courseId);
    if (params.published !== undefined) q.append("published", params.published);
    const qs = q.toString();
    return api.get(`/announcements${qs ? `?${qs}` : ""}`);
  },
  get: (id) => api.get(`/announcements/${id}`),
  create: (data) => api.post("/announcements", data),
  update: (id, data) => api.put(`/announcements/${id}`, data),
  remove: (id) => api.delete(`/announcements/${id}`),
  togglePublish: (id) => api.patch(`/announcements/${id}/publish`),
};
