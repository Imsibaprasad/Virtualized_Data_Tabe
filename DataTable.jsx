import React, { useEffect, useRef, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { generateData } from '../data/mockData';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const { columns: rawColumns, data } = generateData();

function DraggableHeader({ header }) {
  const column = header.column;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: column.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    width: column.getSize(),
    flexShrink: 0,
  };

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={style}
      className="p-2 font-bold bg-gray-100 border border-gray-300 text-sm cursor-move flex items-center justify-between"
    >
      {flexRender(header.column.columnDef.header, header.getContext())}
      <div className="ml-2 flex gap-1">
        <button onClick={() => column.pin?.('left')} className="text-xs text-blue-500">⬅️</button>
        <button onClick={() => column.pin?.('right')} className="text-xs text-blue-500">➡️</button>
        <button onClick={() => column.pin?.(false)} className="text-xs text-red-500">✖️</button>
      </div>
    </div>
  );
}

const initialOrder = rawColumns.map(col => col.accessorKey);

export default function DataTable() {
  const [columnVisibility, setColumnVisibility] = useState({});
  const [columnOrder, setColumnOrder] = useState(initialOrder);
  const [columnPinning, setColumnPinning] = useState({ left: [], right: [] });

  useEffect(() => {
    // Set columnOrder only once after columns are loaded
    setColumnOrder(rawColumns.map(col => col.accessorKey));
  }, []);

  const table = useReactTable({
    data,
    columns: rawColumns,
    state: {
      columnVisibility,
      columnOrder,
      columnPinning,
    },
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: setColumnPinning,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    columnResizeMode: 'onChange',
    enableColumnResizing: true,
    enableColumnPinning: true,
    enableSorting: true,
  });

  const tableContainerRef = useRef(null);

  const rowVirtualizer = useVirtualizer({
    count: table.getRowModel().rows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 35,
    overscan: 10,
  });

  const virtualRows = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      const oldIndex = columnOrder.findIndex(id => id === active.id);
      const newIndex = columnOrder.findIndex(id => id === over.id);
      const newOrder = arrayMove(columnOrder, oldIndex, newIndex);
      setColumnOrder(newOrder);
    }
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-2">
        {table.getAllLeafColumns().map(column => (
          <label key={column.id} className="text-sm">
            <input
              type="checkbox"
              checked={column.getIsVisible()}
              onChange={column.getToggleVisibilityHandler()}
              className="mr-1"
            />
            {column.id}
          </label>
        ))}
      </div>

      <div
        ref={tableContainerRef}
        className="border border-gray-300 overflow-auto h-[600px] w-full"
      >
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={columnOrder}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex w-max">
              {table.getHeaderGroups().map(headerGroup => (
                <React.Fragment key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <DraggableHeader key={header.id} header={header} />
                  ))}
                </React.Fragment>
              ))}
            </div>
          </SortableContext>
        </DndContext>

        <div style={{ height: `${totalSize}px`, position: 'relative' }}>
          {virtualRows.map(virtualRow => {
            const row = table.getRowModel().rows[virtualRow.index];
            return (
              <div
                key={row.id}
                className="flex"
                style={{
                  position: 'absolute',
                  top: 0,
                  transform: `translateY(${virtualRow.start}px)`,
                  width: 'max-content',
                }}
              >
                {row.getVisibleCells().map(cell => (
                  <div
                    key={cell.id}
                    className="p-2 border border-gray-200 text-xs bg-white"
                    style={{
                      width: cell.column.getSize(),
                      flexShrink: 0,
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
