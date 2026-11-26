const generateCsv = (rows, headers) => {
  const escape = (val) => {
    if (val === null || val === undefined) return 'N/A'
    const str = String(val)
    return str.includes(',') || str.includes('"') || str.includes('\n')
      ? '"' + str.replace(/"/g, '""') + '"'
      : str
  }
  const headerRow = headers.map(escape).join(',')
  const dataRows = rows.map(row =>
    headers.map(h => escape(row[h] !== undefined ? row[h] : row[h.toLowerCase()])).join(',')
  )
  return [headerRow, ...dataRows].join('\n')
}
module.exports = { generateCsv }