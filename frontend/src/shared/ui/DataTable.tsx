import type { Key, ReactNode, TableHTMLAttributes } from 'react';

export interface DataTableColumn<Row> {
  key: string;
  header: ReactNode;
  render: (row: Row) => ReactNode;
}

export interface DataTableProps<Row> extends Omit<TableHTMLAttributes<HTMLTableElement>, 'children'> {
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  getRowKey: (row: Row, index: number) => Key;
  wrapperClassName?: string;
}

/** Native table rendering only. The feature owns data, cells and any loading/filter behavior. */
export function DataTable<Row>({ columns, rows, getRowKey, wrapperClassName = 'table-wrap', ...tableProps }: DataTableProps<Row>) {
  return <div className={wrapperClassName}>
    <table {...tableProps}>
      <thead><tr>{columns.map(column => <th key={column.key} scope="col">{column.header}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={getRowKey(row, index)}>
        {columns.map(column => <td key={column.key}>{column.render(row)}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}
