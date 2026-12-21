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

export const attemptApi = {
  start: (quizId, studentId) => api.post(`/quizzes/${quizId}/start`, { studentId }),
  save: (attemptId, answers) => api.put(`/attempts/${attemptId}/save`, { answers }),
  submit: (attemptId, answers) => api.post(`/attempts/${attemptId}/submit`, { answers }),
  result: (attemptId) => api.get(`/attempts/${attemptId}/result`),
  listByStudent: (studentId) => api.get(`/students/${studentId}/attempts`),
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

export const discussionApi = {
  listTopics: (params = {}) => {
    const q = new URLSearchParams();
    if (params.search) q.append("search", params.search);
    if (params.courseId) q.append("courseId", params.courseId);
    const qs = q.toString();
    return api.get(`/discussions/topics${qs ? `?${qs}` : ""}`);
  },
  getTopic: (id) => api.get(`/discussions/topics/${id}`),
  createTopic: (data) => api.post("/discussions/topics", data),
  updateTopic: (id, data) => api.put(`/discussions/topics/${id}`, data),
  deleteTopic: (id) => api.delete(`/discussions/topics/${id}`),
  addComment: (topicId, data) => api.post(`/discussions/topics/${topicId}/comments`, data),
  updateComment: (commentId, data) => api.put(`/discussions/comments/${commentId}`, data),
  deleteComment: (commentId) => api.delete(`/discussions/comments/${commentId}`),
};

export const certificateApi = {
  list: () => api.get('/certificates'),
  get: (id) => api.get(`/certificates/${id}`),
  create: (data) => api.post('/certificates', data),
  remove: (id) => api.delete(`/certificates/${id}`),
  verify: (code) => api.get(`/certificates/verify/${code}`),
};

export const reportApi = {
  analytics: () => api.get('/reports/analytics'),
  students: (params = {}) => {
    const q = new URLSearchParams();
    if (params.from) q.append("from", params.from);
    if (params.to) q.append("to", params.to);
    if (params.course) q.append("course", params.course);
    const qs = q.toString();
    return api.get(`/reports/students${qs ? `?${qs}` : ""}`);
  },
  quizzes: (params = {}) => {
    const q = new URLSearchParams();
    if (params.from) q.append("from", params.from);
    if (params.to) q.append("to", params.to);
    const qs = q.toString();
    return api.get(`/reports/quizzes${qs ? `?${qs}` : ""}`);
  },
  assignments: (params = {}) => {
    const q = new URLSearchParams();
    if (params.from) q.append("from", params.from);
    if (params.to) q.append("to", params.to);
    const qs = q.toString();
    return api.get(`/reports/assignments${qs ? `?${qs}` : ""}`);
  },
  enrollments: () => api.get('/reports/enrollments'),
  attendance: () => api.get('/reports/attendance'),
  payments: () => api.get('/reports/payments'),
};

export const progressApi = {
  performance: (studentId) => api.get(`/students/${studentId}/performance`),
  progress: (studentId) => api.get(`/students/${studentId}/progress`),
};