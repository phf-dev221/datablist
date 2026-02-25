import './DataTable.css';

const DataTable = ({ columns, rows }) => {
  return (
    <div className="data-table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, cellIndex) => (
                <td key={cellIndex} className={row[col] === '' || row[col] === null ? 'empty-cell' : ''}>
                  {row[col] !== null && row[col] !== undefined && row[col] !== ''
                    ? String(row[col])
                    : '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;