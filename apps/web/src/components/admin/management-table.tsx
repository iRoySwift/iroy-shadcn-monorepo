"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@iroy/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@iroy/ui/components/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@iroy/ui/components/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@iroy/ui/components/select";
import { Input } from "@iroy/ui/components/input";
import { Label } from "@iroy/ui/components/label";

import { DataTable, DataTableColumn, DataTableRow } from "./data-table";
import { SearchBox, SearchField } from "./search-box";

export type ManagementField = {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "select";
  options?: { label: string; value: string }[];
  defaultValue?: string;
  required?: boolean;
};

export type ToolbarActions = {
  create?: string;
  bulkUpdate?: string;
  bulkDelete?: string;
  export?: string;
};

type RowAction = {
  label: string;
  onClick?: (row: DataTableRow) => void;
  variant?: React.ComponentProps<typeof Button>["variant"];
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
  rowActionLabels: { edit: string; delete: string };
  formFields: ManagementField[];
  entityName: string;
  bulkUpdateField?: ManagementField;
  extraRowActions?: RowAction[];
  bulkResetLabel?: string;
  onBulkReset?: (keys: Set<string>) => void;
  rowResetLabel?: string;
  onRowReset?: (row: DataTableRow) => void;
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
  onResetPassword?: (row: DataTableRow) => void;
  selectable?: boolean;
  tree?: boolean;
  columnMinWidth?: number;
  columnWidths?: Record<string, number>;
  actionColumnWidth?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  showPagination?: boolean;
};

const updateRowsByKeys = (
  rows: DataTableRow[],
  keys: Set<string>,
  updater: (row: DataTableRow) => DataTableRow
): DataTableRow[] =>
  rows.map(row => {
    const nextChildren = row.children
      ? updateRowsByKeys(row.children, keys, updater)
      : undefined;
    const shouldUpdate = keys.has(row.key);
    const updatedRow = shouldUpdate ? updater(row) : row;
    return nextChildren
      ? { ...updatedRow, children: nextChildren }
      : updatedRow;
  });

const createEmptyValues = (
  fields: ManagementField[],
  source?: DataTableRow
): Record<string, string> => {
  const result: Record<string, string> = {};
  fields.forEach(field => {
    const direct =
      source && (source as Record<string, unknown>)[field.key] !== undefined
        ? (source as Record<string, unknown>)[field.key]
        : undefined;
    const fallback =
      source &&
      (source as Record<string, unknown>)[`${field.key}Value`] !== undefined
        ? (source as Record<string, unknown>)[`${field.key}Value`]
        : undefined;
    const value = direct ?? fallback ?? field.defaultValue ?? "";
    result[field.key] =
      value === undefined || value === null ? "" : String(value);
  });
  return result;
};

const updateRowByKey = (
  rows: DataTableRow[],
  key: string,
  updater: (row: DataTableRow) => DataTableRow
): DataTableRow[] =>
  rows.map(row => {
    if (row.key === key) {
      return updater(row);
    }
    if (row.children) {
      return {
        ...row,
        children: updateRowByKey(row.children, key, updater),
      };
    }
    return row;
  });

const deleteRowsByKeys = (
  rows: DataTableRow[],
  keys: Set<string>
): DataTableRow[] =>
  rows
    .filter(row => !keys.has(row.key))
    .map(row => {
      if (row.children) {
        return {
          ...row,
          children: deleteRowsByKeys(row.children, keys),
        };
      }
      return row;
    });

const filterRows = (
  rows: DataTableRow[],
  filters: Record<string, string>,
  tree?: boolean
): DataTableRow[] => {
  const activeFilters = Object.entries(filters).filter(([, value]) => value);
  if (activeFilters.length === 0) return rows;
  const matches = (row: DataTableRow) =>
    activeFilters.every(([key, value]) =>
      String((row as Record<string, string>)[key] ?? "")
        .toLowerCase()
        .includes(value.toLowerCase())
    );
  if (!tree) {
    return rows.filter(matches);
  }
  const walk = (items: DataTableRow[]): DataTableRow[] =>
    items
      .map(item => {
        const filteredChildren = item.children ? walk(item.children) : [];
        if (matches(item) || filteredChildren.length > 0) {
          return {
            ...item,
            children: filteredChildren,
          };
        }
        return null;
      })
      .filter(Boolean) as DataTableRow[];
  return walk(rows);
};

export function ManagementTable({
  columns,
  initialRows,
  searchFields,
  searchActions,
  toolbarActions,
  rowActionLabels,
  formFields,
  entityName,
  bulkUpdateField,
  extraRowActions,
  renderActionCell,
  onResetPassword,
  selectable = true,
  tree = false,
  columnMinWidth,
  columnWidths,
  actionColumnWidth,
  bulkResetLabel,
  onBulkReset,
  rowResetLabel,
  onRowReset,
  onCreateRow,
  onUpdateRow,
  onDeleteRows,
  onBulkUpdateRows,
  pageSize: pageSizeProp,
  totalCount,
  onPageChange,
  showPagination = true,
}: Props) {
  const [rows, setRows] = useState<DataTableRow[]>(initialRows);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>(
    createEmptyValues(formFields)
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState<string>("");
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkValue, setBulkValue] = useState<string>(
    bulkUpdateField?.defaultValue ?? ""
  );
  const [page, setPage] = useState(1);
  const [pageSize] = useState(Math.max(1, pageSizeProp ?? 10));
  const [, setSaving] = useState(false);
  const [, setDeleting] = useState(false);
  const [, setBulkUpdating] = useState(false);
  const [deleteState, setDeleteState] = useState<{
    open: boolean;
    keys: Set<string>;
    mode: "single" | "bulk";
  }>({ open: false, keys: new Set(), mode: "single" });

  const filteredRows = useMemo(
    () => filterRows(rows, filters, tree),
    [rows, filters, tree]
  );

  // keep local rows in sync with incoming data (e.g., server分页)
  useEffect(() => {
    setRows(initialRows);
    setSelectedKeys(new Set());
  }, [initialRows]);

  const flatCount = useMemo(() => {
    if (!tree) return totalCount ?? filteredRows.length;
    const walk = (items: DataTableRow[]): number =>
      items.reduce(
        (acc, item) => acc + 1 + (item.children ? walk(item.children) : 0),
        0
      );
    return totalCount ?? walk(filteredRows);
  }, [filteredRows, tree, totalCount]);

  const paginationEnabled = showPagination && !tree;
  const totalPages = paginationEnabled
    ? Math.max(1, Math.ceil((totalCount ?? flatCount) / pageSize))
    : 1;
  const currentPage = paginationEnabled ? Math.min(page, totalPages) : 1;
  const paginatedRows = useMemo(() => {
    if (!paginationEnabled) return filteredRows;
    if (totalCount !== undefined) {
      // server-side pagination: rows already paged
      return filteredRows;
    }
    const start = (currentPage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [
    filteredRows,
    currentPage,
    pageSize,
    tree,
    totalCount,
    paginationEnabled,
  ]);

  useEffect(() => {
    if (!paginationEnabled) return;
    if (page > totalPages) {
      setPage(totalPages);
      onPageChange?.(totalPages);
    }
  }, [page, totalPages, onPageChange, paginationEnabled]);

  useEffect(() => {
    if (!paginationEnabled || !onPageChange) return;
    onPageChange(page);
  }, [page, onPageChange, paginationEnabled]);

  useEffect(() => {
    if (!paginationEnabled) return;
    setPage(1);
    onPageChange?.(1);
  }, [filters, pageSize, onPageChange, paginationEnabled]);

  useEffect(() => {
    if (!tree && totalCount !== undefined) {
      onPageChange?.(page);
    }
  }, [page, tree, totalCount, onPageChange]);

  const mergedColumnWidths = useMemo(
    () => ({
      ...(columnWidths ?? {}),
      ...(actionColumnWidth ? { actions: actionColumnWidth } : {}),
    }),
    [actionColumnWidth, columnWidths]
  );

  const handleExport = () => {
    const data = JSON.stringify(filteredRows, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${entityName}-export.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleResetFilters = () => {
    setFilters({});
    setActionError("");
  };

  const openCreate = () => {
    setFormMode("create");
    setEditingKey(null);
    setFormValues(createEmptyValues(formFields));
    setFormErrors({});
    setActionError("");
    setFormOpen(true);
  };

  const openEdit = (row: DataTableRow) => {
    setFormMode("edit");
    setEditingKey(row.key);
    setFormValues(createEmptyValues(formFields, row));
    setFormErrors({});
    setActionError("");
    setFormOpen(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    formFields.forEach(field => {
      if (field.required) {
        const value = formValues[field.key];
        if (!value || value.toString().trim() === "") {
          errors[field.key] = "必填";
        }
      }
    });
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const saveForm = async () => {
    try {
      setSaving(true);
      if (!validateForm()) {
        throw new Error("请完善必填项");
      }
      if (formMode === "create") {
        if (onCreateRow) {
          const created = await onCreateRow(formValues);
          if (created) {
            const key = created.key ?? (created.id as string);
            setRows(prev => [...prev, { ...created, key }]);
          }
        } else {
          const newKey =
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}`;
          const now = new Date();
          const createdAt =
            formValues.createdAt ||
            `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
              now.getDate()
            ).padStart(
              2,
              "0"
            )} ${String(now.getHours()).padStart(2, "0")}:${String(
              now.getMinutes()
            ).padStart(2, "0")}`;
          setRows(prev => [
            ...prev,
            {
              key: newKey,
              ...formValues,
              id: formValues.id || newKey,
              createdAt,
            },
          ]);
        }
      } else if (editingKey) {
        if (onUpdateRow) {
          const updated = await onUpdateRow(editingKey, formValues);
          if (updated) {
            const key = updated.key ?? (updated.id as string) ?? editingKey;
            setRows(prev =>
              updateRowByKey(prev, editingKey, () => ({
                ...updated,
                key,
              }))
            );
          }
        } else {
          setRows(prev =>
            updateRowByKey(prev, editingKey, row => ({
              ...row,
              ...formValues,
            }))
          );
        }
      }
      setFormErrors({});
      setFormOpen(false);
    } catch (error) {
      console.error(error);
      setFormErrors(prev => ({
        ...prev,
        _form: (error as Error).message || "保存失败",
      }));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (keys: Set<string>, mode: "single" | "bulk") => {
    setDeleteState({ open: true, keys, mode });
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      if (onDeleteRows) {
        await onDeleteRows(deleteState.keys);
      }
      setRows(prev => deleteRowsByKeys(prev, deleteState.keys));
      setSelectedKeys(new Set());
      setDeleteState({ open: false, keys: new Set(), mode: "single" });
      setActionError("");
    } catch (error) {
      console.error(error);
      setActionError((error as Error).message || "删除失败");
    } finally {
      setDeleting(false);
    }
  };

  const openBulkUpdate = () => {
    if (!bulkUpdateField) return;
    setBulkOpen(true);
  };

  const applyBulkUpdate = async () => {
    if (!bulkUpdateField) return;
    try {
      setBulkUpdating(true);
      if (onBulkUpdateRows) {
        await onBulkUpdateRows(selectedKeys, bulkValue);
      }
      setRows(prev =>
        updateRowsByKeys(prev, selectedKeys, row => ({
          ...row,
          [bulkUpdateField.key]: bulkValue,
        }))
      );
      setBulkOpen(false);
      setActionError("");
    } catch (error) {
      console.error(error);
      setActionError((error as Error).message || "批量更新失败");
    } finally {
      setBulkUpdating(false);
    }
  };

  const rowActions: RowAction[] = [
    { label: rowActionLabels.edit, onClick: openEdit },
    {
      label: rowActionLabels.delete,
      onClick: (row: DataTableRow) =>
        confirmDelete(new Set([row.key]), "single"),
      variant: "ghost" as const,
    },
    ...(rowResetLabel && onRowReset
      ? [
          {
            label: rowResetLabel,
            onClick: (row: DataTableRow) => onRowReset(row),
            variant: "ghost" as const,
          },
        ]
      : []),
    ...(extraRowActions ?? []),
  ];

  const actionHelpers = {
    onEdit: openEdit,
    onDelete: (row: DataTableRow) =>
      confirmDelete(new Set([row.key]), "single"),
    onResetPassword,
  };

  const getColKey = (column: DataTableColumn) =>
    column.accessorKey ?? column.key ?? "";

  const mergedColumns = useMemo(
    () =>
      columns.map(column => {
        if (getColKey(column) === "actions" && renderActionCell) {
          return {
            ...column,
            cell: (row: DataTableRow) => renderActionCell(row, actionHelpers),
          };
        }
        return column;
      }),
    [actionHelpers, columns, renderActionCell]
  );

  return (
    <>
      <SearchBox
        fields={searchFields}
        onSubmit={values => setFilters(values)}
        onReset={handleResetFilters}
        actions={searchActions}
      />

      <div className="border-border/50 bg-muted/20 rounded-xl border px-4 py-3">
        <div className="flex flex-wrap gap-2 pb-3">
          {toolbarActions.create && (
            <Button onClick={openCreate}>{toolbarActions.create}</Button>
          )}
          {toolbarActions.bulkUpdate && bulkUpdateField && (
            <Button
              variant="outline"
              disabled={selectedKeys.size === 0}
              onClick={openBulkUpdate}>
              {toolbarActions.bulkUpdate}
            </Button>
          )}
          {toolbarActions.bulkDelete && (
            <Button
              variant="outline"
              disabled={selectedKeys.size === 0}
              onClick={() => confirmDelete(new Set(selectedKeys), "bulk")}>
              {toolbarActions.bulkDelete}
            </Button>
          )}
          {toolbarActions.export && (
            <Button variant="outline" onClick={handleExport}>
              {toolbarActions.export}
            </Button>
          )}
          {bulkResetLabel && (
            <Button
              variant="outline"
              disabled={selectedKeys.size === 0}
              onClick={() =>
                onBulkReset
                  ? onBulkReset(selectedKeys)
                  : alert(`${bulkResetLabel} (${selectedKeys.size})`)
              }>
              {bulkResetLabel}
            </Button>
          )}
        </div>

        <DataTable
          columns={mergedColumns}
          rows={paginatedRows}
          columnMinWidth={columnMinWidth}
          columnWidths={mergedColumnWidths}
          selectable={selectable}
          tree={tree}
          selectedKeys={selectedKeys}
          onSelectionChange={setSelectedKeys}
          rowActions={rowActions}
        />
      </div>

      {actionError && (
        <p className="text-destructive px-2 py-2 text-sm">{actionError}</p>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {formMode === "create"
                ? toolbarActions.create
                : rowActionLabels.edit}
            </DialogTitle>
            <DialogDescription>
              {formMode === "create"
                ? `${toolbarActions.create ?? "Create"} ${entityName}`
                : `${rowActionLabels.edit} ${entityName}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {formFields.map(field => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key} className="flex items-center gap-1">
                  {field.label}
                  {field.required && (
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  )}
                </Label>
                {field.type === "select" ? (
                  <Select
                    value={formValues[field.key]}
                    onValueChange={value =>
                      setFormValues(prev => {
                        const next = { ...prev, [field.key]: value };
                        setFormErrors(errors => {
                          const updated = { ...errors };
                          delete updated[field.key];
                          return updated;
                        });
                        return next;
                      })
                    }>
                    <SelectTrigger id={field.key}>
                      <SelectValue placeholder={field.placeholder} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options?.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id={field.key}
                    placeholder={field.placeholder}
                    value={formValues[field.key]}
                    onChange={event =>
                      setFormValues(prev => {
                        const next = {
                          ...prev,
                          [field.key]: event.target.value,
                        };
                        setFormErrors(errors => {
                          const updated = { ...errors };
                          delete updated[field.key];
                          return updated;
                        });
                        return next;
                      })
                    }
                  />
                )}
                {formErrors[field.key] && (
                  <p className="text-destructive text-xs">
                    {formErrors[field.key]}
                  </p>
                )}
              </div>
            ))}
            {formErrors._form && (
              <p className="text-destructive text-xs">{formErrors._form}</p>
            )}
          </div>
          <DialogFooter className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              取消
            </Button>
            <Button onClick={saveForm}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {bulkUpdateField && (
        <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{toolbarActions.bulkUpdate}</DialogTitle>
              <DialogDescription>
                {toolbarActions.bulkUpdate} {entityName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-2">
              <Label htmlFor={`bulk-${bulkUpdateField.key}`}>
                {bulkUpdateField.label}
              </Label>
              {bulkUpdateField.type === "select" ? (
                <Select
                  value={bulkValue}
                  onValueChange={value => setBulkValue(value)}>
                  <SelectTrigger id={`bulk-${bulkUpdateField.key}`}>
                    <SelectValue placeholder={bulkUpdateField.placeholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {bulkUpdateField.options?.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id={`bulk-${bulkUpdateField.key}`}
                  value={bulkValue}
                  placeholder={bulkUpdateField.placeholder}
                  onChange={event => setBulkValue(event.target.value)}
                />
              )}
            </div>
            <DialogFooter className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => setBulkOpen(false)}>
                取消
              </Button>
              <Button onClick={applyBulkUpdate}>确定</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <AlertDialog
        open={deleteState.open}
        onOpenChange={open => setDeleteState(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteState.mode === "bulk"
                ? (toolbarActions.bulkDelete ?? rowActionLabels.delete)
                : rowActionLabels.delete}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteState.mode === "bulk"
                ? `确认批量删除选中的${deleteState.keys.size}条${entityName}记录？此操作不可恢复。`
                : `确认删除${deleteState.keys.size}条${entityName}记录？此操作不可恢复。`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-wrap justify-end gap-2">
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>确定</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
