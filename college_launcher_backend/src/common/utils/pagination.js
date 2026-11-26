const applyPaginationAndFilter = (baseQuery, queryParams) => {
  const page = Math.max(1, parseInt(queryParams.page) || 1)
  const limit = Math.min(1000, Math.max(1, parseInt(queryParams.limit) || 10))
  const skip = (page - 1) * limit
  const sort = queryParams.sortBy
    ? { [queryParams.sortBy]: queryParams.sortOrder === 'asc' ? 1 : -1 }
    : { createdAt: -1 }
  return { filter: baseQuery, skip, limit, sort, page }
}

const paginatedResponse = (data, total, page, limit) => {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.max(1, parseInt(limit) || 10)
  const totalPages = Math.ceil(total / limit)
  return {
    data,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  }
}
module.exports = { applyPaginationAndFilter, paginatedResponse }