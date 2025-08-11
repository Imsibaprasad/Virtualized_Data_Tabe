import { faker } from '@faker-js/faker';

export const generateData = (rowCount = 2000, colCount = 80) => {
  const columns = Array.from({ length: colCount }, (_, i) => ({
    accessorKey: `col_${i}`,
    header: `Column ${i + 1}`,
    size: 150,
    enableResizing: true,
    enablePinning: true,
  }));

  const data = Array.from({ length: rowCount }, () => {
    const row = {};
    for (let i = 0; i < colCount; i++) {
      row[`col_${i}`] = faker.word.words(2);
    }
    return row;
  });

  return { columns, data };
};

