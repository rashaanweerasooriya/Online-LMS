const { staffScope } = require("./learningAccess");
const moduleRepository = require("../repositories/moduleRepository");

class ModuleError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function validateObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ModuleError("A JSON object is required.", 400);
  }
}

function readText(value, field, max, required = false) {
  if (typeof value !== "string") {
    throw new ModuleError(`${field} must be a string.`, 400);
  }

  const text = value.trim();
  if ((required && !text) || text.length > max) {
    throw new ModuleError(`Invalid ${field}.`, 400);
  }

  return text;
}

async function list(courseId) {
  const modules = await moduleRepository.findByCourse(courseId);
  if (!modules) throw new ModuleError("Course not found.", 404);
  return modules;
}

function find(modules, moduleId) {
  const item = modules.find((module) => module.id === moduleId);
  if (!item) throw new ModuleError("Module not found in this course.", 404);
  return item;
}

async function detail(courseId, moduleId) {
  return find(await list(courseId), moduleId);
}

async function mutate(courseId, operation) {
  const result = await moduleRepository.withCourseLock(
    courseId,
    async (tx, id) => {
      const modules = await moduleRepository.findByCourse(id, tx);
      return operation(tx, id, modules);
    },
  );

  if (result === null) throw new ModuleError("Course not found.", 404);
  return result;
}

function create(courseId, body) {
  validateObject(body);

  const data = {
    title: readText(body.title, "title", 160, true),
    description: readText(body.description ?? "", "description", 4000),
    objectives: readText(body.objectives ?? "", "objectives", 4000),
  };

  return mutate(courseId, (tx, id, modules) =>
    tx.courseModule.create({
      data: {
        ...data,
        courseId: id,
        position: (modules.at(-1)?.position ?? 0) + 1,
      },
    }),
  );
}

function update(courseId, moduleId, body) {
  validateObject(body);
  const data = {};

  if (Object.hasOwn(body, "title")) {
    data.title = readText(body.title, "title", 160, true);
  }
  if (Object.hasOwn(body, "description")) {
    data.description = readText(body.description, "description", 4000);
  }
  if (Object.hasOwn(body, "objectives")) {
    data.objectives = readText(body.objectives, "objectives", 4000);
  }

  return mutate(courseId, (tx, id, modules) => {
    const current = find(modules, moduleId);
    return Object.keys(data).length
      ? tx.courseModule.update({ where: { id: current.id }, data })
      : current;
  });
}

function remove(courseId, moduleId) {
  return mutate(courseId, async (tx, id, modules) => {
    const current = find(modules, moduleId);
    await tx.courseModule.delete({ where: { id: current.id } });

    const remainingIds = modules
      .filter((item) => item.id !== current.id)
      .map((item) => item.id);

    await moduleRepository.writeOrder(tx, id, remainingIds);
  });
}

function reorder(courseId, body) {
  validateObject(body);
  const { ids } = body;

  return mutate(courseId, async (tx, id, modules) => {
    const byId = new Map(modules.map((item) => [item.id, item]));

    if (
      !Array.isArray(ids) ||
      ids.length !== modules.length ||
      new Set(ids).size !== modules.length ||
      !ids.every((moduleId) => byId.has(moduleId))
    ) {
      throw new ModuleError(
        "ids must contain every module ID for this course exactly once.",
        400,
      );
    }

    await moduleRepository.writeOrder(tx, id, ids);
    return moduleRepository.findByCourse(id, tx);
  });
}

module.exports = {
  ModuleError,
  listCourses: (user) => moduleRepository.listCourses(staffScope(user)),
  list,
  detail,
  create,
  update,
  remove,
  reorder,
};
