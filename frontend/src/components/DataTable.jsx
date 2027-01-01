import React, { useState, useMemo } from "react";

const DataTable = ({
  columns,
  data = [],
  itemsPerPage = 10,
  searchPlaceholder = "Rechercher...",
  searchableKeys = [],
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "ascending" });

  // Reset page on search query change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  // Sorting logic
  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  // Filtered & Sorted data
  const filteredSortedData = useMemo(() => {
    let result = [...data];

    // Search filter
    if (searchQuery.trim() !== "" && searchableKeys.length > 0) {
      const query = searchQuery.toLowerCase();
      result = result.filter((row) => {
        return searchableKeys.some((key) => {
          const val = row[key];
          if (val === null || val === undefined) return false;
          return String(val).toLowerCase().includes(query);
        });
      });
    }

    // Sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;

        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortConfig.direction === "ascending" ? aVal - bVal : bVal - aVal;
        }

        const aStr = String(aVal).toLowerCase();
        const bStr = String(bVal).toLowerCase();

        if (aStr < bStr) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (aStr > bStr) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [data, searchQuery, searchableKeys, sortConfig]);

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredSortedData.length / itemsPerPage));
  
  // Adjusted current page boundaries
  const activePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const startIndex = (activePage - 1) * itemsPerPage;
    return filteredSortedData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredSortedData, activePage, itemsPerPage]);

  return (
    <div className="data-table-container">
      {searchableKeys.length > 0 && (
        <div className="table-search-bar">
          <input
            type="text"
            className="table-search-input"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={handleSearchChange}
          />
          <span className="table-search-icon">🔍</span>
        </div>
      )}

      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col, index) => (
                <th
                  key={index}
                  onClick={() => col.sortable !== false && requestSort(col.key)}
                  style={{ cursor: col.sortable !== false ? "pointer" : "default" }}
                  className={sortConfig.key === col.key ? `sorted-${sortConfig.direction}` : ""}
                >
                  <div className="th-content">
                    {col.header}
                    {col.sortable !== false && (
                      <span className="sort-indicator">
                        {sortConfig.key === col.key
                          ? sortConfig.direction === "ascending"
                            ? " ▴"
                            : " ▾"
                          : " ⇅"}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="table-empty-state">
                  Aucun résultat trouvé
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {columns.map((col, colIndex) => (
                    <td key={colIndex}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-pagination">
        <span className="table-info">
          Affichage de {(activePage - 1) * itemsPerPage + 1} à{" "}
          {Math.min(activePage * itemsPerPage, filteredSortedData.length)} sur{" "}
          {filteredSortedData.length} éléments
        </span>
        <div className="pagination-buttons">
          <button
            className="btn btn-secondary"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={activePage === 1}
          >
            Précédent
          </button>
          <span className="page-number">
            Page {activePage} sur {totalPages}
          </span>
          <button
            className="btn btn-secondary"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={activePage === totalPages}
          >
            Suivant
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataTable;
