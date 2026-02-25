export const fileHistory = [
  {
    id: 1,
    name: 'sales_data_2024.csv',
    type: 'conversion',
    action: 'CSV → Excel',
    date: '2024-02-05',
    rows: 1250
  },
  {
    id: 2,
    name: 'customer_list.xlsx',
    type: 'cleaning',
    action: 'Remove duplicates',
    date: '2024-02-04',
    rows: 3420
  },
  {
    id: 3,
    name: 'inventory.json',
    type: 'conversion',
    action: 'JSON → CSV',
    date: '2024-02-03',
    rows: 890
  },
  {
    id: 4,
    name: 'employee_data.csv',
    type: 'cleaning',
    action: 'Fill missing values',
    date: '2024-02-02',
    rows: 567
  },
  {
    id: 5,
    name: 'products.xlsx',
    type: 'conversion',
    action: 'Excel → JSON',
    date: '2024-02-01',
    rows: 2100
  }
];

export const statsOverTime = [
  { date: '2024-01-29', files: 5 },
  { date: '2024-01-30', files: 8 },
  { date: '2024-01-31', files: 6 },
  { date: '2024-02-01', files: 10 },
  { date: '2024-02-02', files: 7 },
  { date: '2024-02-03', files: 9 },
  { date: '2024-02-04', files: 12 },
  { date: '2024-02-05', files: 11 }
];

export const sampleTableData = {
  columns: ['ID', 'Name', 'Email', 'Age', 'Country', 'Status'],
  rows: [
    ['1', 'John Doe', 'john@example.com', '28', 'USA', 'Active'],
    ['2', 'Jane Smith', 'jane@example.com', '34', 'UK', 'Active'],
    ['3', 'Bob Johnson', '', '45', 'Canada', 'Inactive'],
    ['4', 'Alice Brown', 'alice@example.com', '29', 'USA', 'Active'],
    ['5', 'Charlie Wilson', 'charlie@example.com', '', 'Australia', 'Active'],
    ['6', 'Diana Lee', 'diana@example.com', '31', 'Singapore', 'Active'],
    ['7', 'Bob Johnson', '', '45', 'Canada', 'Inactive'],
    ['8', 'Frank Miller', 'frank@example.com', '38', 'Germany', 'Active'],
    ['9', 'Grace Taylor', 'grace@example.com', '27', 'France', 'Active'],
    ['10', 'Henry Davis', 'henry@example.com', '42', 'Spain', 'Inactive']
  ]
};

export const dataStats = {
  totalRows: 250,
  totalColumns: 6,
  missingValues: 23,
  duplicateRows: 2
};
