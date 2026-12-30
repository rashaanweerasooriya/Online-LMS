const getPaginationParams = (query = {}, defaultLimit = 10, maxLimit = 100) => {
  const parsedPage = Number.parseInt(query.page, 10);
  const parsedLimit = Number.parseInt(query.limit, 10);

  const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const limit =
    Number.isNaN(parsedLimit) || parsedLimit < 1
      ? defaultLimit
      : Math.min(parsedLimit, maxLimit);

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const buildPaginationMeta = (total, page, limit) => {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
};

module.exports = { getPaginationParams, buildPaginationMeta };