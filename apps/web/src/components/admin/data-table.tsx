"use client";

import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@iroy/ui/components/table";
import { Checkbox } from "@iroy/ui/components/checkbox";
import { Button } from "@iroy/ui/components/button";
import { cn } from "@iroy/ui/lib/utils";

export type DataTableColumn = {
  accessorKey?: string;
  key?: string; // backward compatibility
  header?: React.ReactNode | ((column: DataTableColumn) => React.ReactNode);
  label?: string; // backward compatibility
  width?: number;
  cell?: (row: DataTableRow) => React.ReactNode;
};

export type DataTableRow = {
  key: string;
  values?: Record<string, React.ReactNode>;
  children?: DataTableRow[];
} & Record<string, unknown>;

type Props = {
  columns: DataTableColumn[];
  rows: DataTableRow[];
  actionLabels?: string[];
  selectable?: boolean;
  tree?: boolean;
  columnMinWidth?: number;
  columnWidths?: Record<string, number>;
  tableMinWidth?: number;
  maxHeight?: number;
  selectedKeys?: Set<string>;
  onSelectionChange?: (keys: Set<string>) => void;
  rowActions?: {
    label: string;
    onClick?: (row: DataTableRow) => void;
    variant?: React.ComponentProps<typeof Button>["variant"];
  }[];
  renderActions?: (row: DataTableRow) => React.ReactNode;
};

export function DataTable({
  columns,
  rows,
  actionLabels,
  selectable = true,
  tree = false,
  columnMinWidth,
  columnWidths,
  tableMinWidth,
  maxHeight = 540,
  selectedKeys: selectedKeysProp,
  onSelectionChange,
  rowActions,
  renderActions,
}: Props) {
  const getColKey = (column: DataTableColumn) =>
    column.accessorKey ?? column.key ?? "";
  const actionColumnDef = columns.find(col => getColKey(col) === "actions");
  const dataColumns = columns.filter(col => getColKey(col) !== "actions");
  const hasActions = Boolean(actionColumnDef);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(
    selectedKeysProp ?? new Set()
  );
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    const allKeys = new Set<string>();
    const collect = (items: DataTableRow[]) => {
      items.forEach(item => {
        allKeys.add(item.key);
        if (item.children) collect(item.children);
      });
    };
    collect(rows);
    setExpandedKeys(allKeys);
  }, [rows]);

  useEffect(() => {
    if (selectedKeysProp) {
      setSelectedKeys(selectedKeysProp);
    }
  }, [selectedKeysProp]);

  useEffect(() => {
    onSelectionChange?.(selectedKeys);
  }, [onSelectionChange, selectedKeys]);

  const updateSelection = (
    updater: (prev: Set<string>) => Set<string>
  ): void => {
    setSelectedKeys(prev => {
      const next = updater(prev);
      return selectedKeysProp ?? next;
    });
  };

  const selectedAll =
    selectable && selectedKeys.size > 0 && selectedKeys.size === rows.length;

  const renderActionButtons = (row: DataTableRow) => {
    const actions: {
      label: string;
      onClick?: (row: DataTableRow) => void;
      variant?: React.ComponentProps<typeof Button>["variant"];
    }[] =
      rowActions ??
      (actionLabels ?? ["编辑", "删除"]).map(label => ({ label }));

    return (
      <div className="flex flex-wrap gap-2">
        {actions.map(action => (
          <Button
            key={action.label}
            size="sm"
            variant={action.variant ?? "ghost"}
            onClick={action.onClick ? () => action.onClick?.(row) : undefined}>
            {action.label}
          </Button>
        ))}
      </div>
    );
  };

  return (
    <div
      className={cn(
        "border-border/50 w-full max-w-full overflow-hidden rounded-xl border shadow-sm",
        selectedAll ? "bg-muted/70" : "bg-muted/40"
      )}>
      <div
        className="relative overflow-y-auto"
        style={{ maxHeight: maxHeight ?? undefined }}>
        <div className="overflow-x-auto">
          <Table
            className="min-w-full table-fixed"
            style={tableMinWidth ? { minWidth: tableMinWidth } : undefined}>
            <TableHeader className="bg-muted/70 sticky top-0 z-10 backdrop-blur-sm">
              <TableRow className="border-border/50">
                {selectable && (
                  <TableHead className="w-12">
                    <Checkbox
                      checked={
                        selectedKeys.size > 0 &&
                        selectedKeys.size === rows.length
                      }
                      onCheckedChange={checked => {
                        if (checked) {
                          updateSelection(() => new Set(rows.map(r => r.key)));
                        } else {
                          updateSelection(() => new Set());
                        }
                      }}
                      aria-label="Select all"
                    />
                  </TableHead>
                )}
                {dataColumns.map(column => (
                  <TableHead
                    key={getColKey(column)}
                    className="text-muted-foreground/90 text-xs font-medium whitespace-nowrap"
                    style={
                      (column.width ??
                      columnWidths?.[getColKey(column)] ??
                      columnMinWidth)
                        ? {
                            minWidth:
                              column.width ??
                              columnWidths?.[getColKey(column)] ??
                              columnMinWidth,
                          }
                        : undefined
                    }>
                    {typeof column.header === "function"
                      ? column.header(column)
                      : (column.header ?? column.label ?? getColKey(column))}
                  </TableHead>
                ))}
                {hasActions && (
                  <TableHead
                    className="text-muted-foreground/90 text-xs font-medium whitespace-nowrap"
                    style={
                      actionColumnDef?.width ||
                      columnWidths?.actions ||
                      columnMinWidth
                        ? {
                            minWidth:
                              actionColumnDef?.width ??
                              columnWidths?.actions ??
                              columnMinWidth,
                          }
                        : undefined
                    }>
                    {actionColumnDef?.label ?? "操作"}
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-border/60 divide-y">
              {rows.map(row => (
                <RowRenderer
                  key={row.key}
                  row={row}
                  columns={dataColumns}
                  selectable={selectable}
                  selectedKeys={selectedKeys}
                  onSelectChange={updateSelection}
                  tree={tree}
                  expandedKeys={expandedKeys}
                  onToggleExpand={setExpandedKeys}
                  columnMinWidth={columnMinWidth}
                  columnWidths={columnWidths}
                  hasActions={hasActions}
                  actionColumnDef={actionColumnDef}
                  actionWidth={
                    actionColumnDef?.width ??
                    columnWidths?.[
                      getColKey(actionColumnDef ?? { key: "actions" })
                    ] ??
                    columnMinWidth
                  }
                  renderActions={renderActions ?? renderActionButtons}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

type RowProps = {
  row: DataTableRow;
  columns: DataTableColumn[];
  selectable?: boolean;
  selectedKeys?: Set<string>;
  onSelectChange?: (updater: (prev: Set<string>) => Set<string>) => void;
  tree?: boolean;
  expandedKeys?: Set<string>;
  onToggleExpand?: React.Dispatch<React.SetStateAction<Set<string>>>;
  columnMinWidth?: number;
  columnWidths?: Record<string, number>;
  hasActions?: boolean;
  actionWidth?: number;
  actionColumnDef?: DataTableColumn | undefined;
  renderActions: (row: DataTableRow) => React.ReactNode;
  depth?: number;
};

function RowRenderer({
  row,
  columns,
  selectable,
  selectedKeys,
  onSelectChange,
  tree,
  expandedKeys,
  onToggleExpand,
  columnMinWidth,
  columnWidths,
  hasActions,
  actionWidth,
  actionColumnDef,
  renderActions,
  depth = 0,
}: RowProps) {
  const isSelected = selectedKeys?.has(row.key);
  const isExpanded = expandedKeys?.has(row.key);
  const rowValues = row.values ?? (row as Record<string, unknown>);

  const toggleRow = (checked: boolean | "indeterminate") => {
    if (!selectedKeys || !onSelectChange) return;
    onSelectChange(prev => {
      const next = new Set(prev);
      if (checked) {
        next.add(row.key);
      } else {
        next.delete(row.key);
      }
      return next;
    });
  };

  const toggleExpand = () => {
    if (!onToggleExpand || !expandedKeys || !row.children) return;
    const next = new Set(expandedKeys);
    if (isExpanded) {
      next.delete(row.key);
    } else {
      next.add(row.key);
    }
    onToggleExpand(next);
  };

  return (
    <>
      <TableRow
        className={cn(
          "border-border/30 transition-colors",
          isSelected ? "bg-muted/70" : "hover:bg-muted/50"
        )}>
        {selectable && (
          <TableCell className="w-12">
            <Checkbox
              checked={isSelected}
              onCheckedChange={toggleRow}
              aria-label="Select row"
            />
          </TableCell>
        )}
        {columns.map((column, index) => {
          const colKey = column.accessorKey ?? column.key ?? "";
          const hasChildren = !!row.children?.length;
          const baseValue = rowValues?.[colKey] ?? "--";
          const content =
            column.cell?.(row) ??
            (tree && index === 0 ? (
              <div
                className="flex items-center gap-2"
                style={{ paddingLeft: depth * 16 }}>
                {hasChildren ? (
                  <button
                    type="button"
                    onClick={toggleExpand}
                    className="text-muted-foreground hover:text-foreground text-sm transition">
                    {isExpanded ? "−" : "+"}
                  </button>
                ) : (
                  <span className="w-3" />
                )}
                <span>{baseValue}</span>
              </div>
            ) : (
              baseValue
            ));

          return (
            <TableCell
              key={colKey}
              style={
                (column.width ?? columnWidths?.[colKey] ?? columnMinWidth)
                  ? {
                      minWidth:
                        column.width ??
                        columnWidths?.[colKey] ??
                        columnMinWidth,
                    }
                  : undefined
              }>
              {content}
            </TableCell>
          );
        })}
        {hasActions && (
          <TableCell
            style={actionWidth ? { minWidth: actionWidth } : undefined}>
            {actionColumnDef?.cell
              ? actionColumnDef.cell(row)
              : renderActions(row)}
          </TableCell>
        )}
      </TableRow>
      {isExpanded &&
        row.children?.map(child => (
          <RowRenderer
            key={child.key}
            row={child}
            columns={columns}
            selectable={selectable}
            selectedKeys={selectedKeys}
            onSelectChange={onSelectChange}
            tree={tree}
            expandedKeys={expandedKeys}
            onToggleExpand={onToggleExpand}
            columnMinWidth={columnMinWidth}
            columnWidths={columnWidths}
            hasActions={hasActions}
            actionWidth={actionWidth}
            actionColumnDef={actionColumnDef}
            renderActions={renderActions}
            depth={depth + 1}
          />
        ))}
    </>
  );
}
