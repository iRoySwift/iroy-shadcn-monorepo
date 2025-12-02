"use client";

import React from "react";
import { Button } from "@iroy/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@iroy/ui/components/dropdown-menu";
import { MoreHorizontal } from "@iroy/ui/icons";

import {
  ManagementTable,
  ManagementField,
  ToolbarActions,
} from "./management-table";
import { DataTableRow, DataTableColumn } from "./data-table";
import { SearchField } from "./search-box";

type ActionLabels = {
  edit: string;
  delete: string;
  resetPwd?: string;
  actionColumnLabel: string;
};

type Props = {
  columns: DataTableColumn[];
  initialRows: DataTableRow[];
  searchFields: SearchField[];
  searchActions?: {
    query?: string;
    reset?: string;
  };
  toolbarActions: ToolbarActions;
  rowActionLabels: ActionLabels;
  formFields: ManagementField[];
  entityName: string;
  bulkUpdateField?: ManagementField;
  columnMinWidth?: number;
  selectable?: boolean;
  tree?: boolean;
  columnWidths?: Record<string, number>;
  actionColumnWidth?: number;
  bulkResetLabel?: string;
  rowResetLabel?: string;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  showPagination?: boolean;
  onCreateRow?: (
    values: Record<string, string>
  ) => Promise<DataTableRow | null>;
  onUpdateRow?: (
    key: string,
    values: Record<string, string>
  ) => Promise<DataTableRow | null>;
  onDeleteRows?: (keys: Set<string>) => Promise<void>;
  onBulkUpdateRows?: (keys: Set<string>, value: string) => Promise<void>;
  renderActionCell?: (
    row: DataTableRow,
    helpers: {
      onEdit: (row: DataTableRow) => void;
      onDelete: (row: DataTableRow) => void;
      onResetPassword?: (row: DataTableRow) => void;
    }
  ) => React.ReactNode;
};

export function ManagementTableClient({
  columns,
  initialRows,
  searchFields,
  searchActions,
  toolbarActions,
  rowActionLabels,
  formFields,
  entityName,
  bulkUpdateField,
  columnMinWidth,
  selectable,
  tree,
  columnWidths,
  actionColumnWidth,
  bulkResetLabel,
  rowResetLabel,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  showPagination,
  onCreateRow,
  onUpdateRow,
  onDeleteRows,
  onBulkUpdateRows,
  renderActionCell,
}: Props) {
  const handleResetPassword = (row: DataTableRow) => {
    if (rowActionLabels.resetPwd) {
      alert(`${rowActionLabels.resetPwd}: ${row.name ?? row.id ?? row.key}`);
    }
  };

  return (
    <ManagementTable
      columns={columns}
      initialRows={initialRows}
      searchFields={searchFields}
      searchActions={searchActions}
      toolbarActions={toolbarActions}
      rowActionLabels={{
        edit: rowActionLabels.edit,
        delete: rowActionLabels.delete,
      }}
      formFields={formFields}
      entityName={entityName}
      bulkUpdateField={bulkUpdateField}
      columnMinWidth={columnMinWidth}
      selectable={selectable}
      tree={tree}
      columnWidths={columnWidths}
      actionColumnWidth={actionColumnWidth}
      pageSize={pageSize}
      totalCount={totalCount}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      showPagination={showPagination}
      bulkResetLabel={bulkResetLabel}
      rowResetLabel={rowResetLabel}
      onRowReset={rowResetLabel ? handleResetPassword : undefined}
      onCreateRow={onCreateRow}
      onUpdateRow={onUpdateRow}
      onDeleteRows={onDeleteRows}
      onBulkUpdateRows={onBulkUpdateRows}
      renderActionCell={
        renderActionCell ??
        ((row, helpers) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">
                  {rowActionLabels.actionColumnLabel}
                </span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                {rowActionLabels.actionColumnLabel}
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={() => helpers.onEdit(row)}>
                {rowActionLabels.edit}
              </DropdownMenuItem>
              {rowActionLabels.resetPwd && (
                <DropdownMenuItem
                  onClick={() =>
                    helpers.onResetPassword
                      ? helpers.onResetPassword(row)
                      : handleResetPassword(row)
                  }>
                  {rowActionLabels.resetPwd}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => helpers.onDelete(row)}>
                {rowActionLabels.delete}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ))
      }
      onResetPassword={handleResetPassword}
    />
  );
}
