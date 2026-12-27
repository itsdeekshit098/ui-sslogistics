"use client";

import { deleteWords } from "@/lib/confirmWords";
import { Skeleton } from "@ui/components/skeleton";
import { clearLookups } from "@/store/lookupsSlice";
import { useAppDispatch } from "@/store/hooks";
import React, { useEffect, useState } from "react";
import { callApi } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { useLoadData } from "@/hooks/useLoadData";
import { lazyModal } from "@/lib/lazyModal";
import { Trash2Icon, SlidersIcon, PlusIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Badge } from "@ui/components/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/components/select";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Card, CardDescription, CardHeader } from "@ui/components/card";
import type { LookupOption } from "@/components/lookupSelect";
import { LISTS } from "./listSettings.constants";
import { ListSettingsDesktop } from "./listSettingsDesktop";
import { Box2, Box3, Box4, Row, Row2, Row3, Row4, Row5, StyledButton, StyledCardContent, StyledList, Text2, LoadingRows } from "./listSettings.styled";

const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

export function ListSettings() {
  const isMobile = useIsMobile();
  const [activeCategory, setActiveCategory] = useState(LISTS[0].key);
  // include_inactive so switched-off options remain manageable here, even
  // though the pickers elsewhere hide them.
  const optionList = useLoadData<{ data: LookupOption[] }>(
    `/api/lookups?category=${encodeURIComponent(activeCategory)}&include_inactive=true`,
    { fallbackError: "Failed to load list" },
  );
  const options = optionList.data?.data ?? [];
  const loading = optionList.loading;
  // A failed add or switch shows here too, under the load's own error.
  const [actionError, setError] = useState<string | null>(null);
  const error = optionList.error ?? actionError;
  const setOptions = (change: (list: LookupOption[]) => LookupOption[]) =>
    optionList.updateData((current) => ({ data: change(current?.data ?? []) }));

  // Wide screens show how many choices every list has; the open list is counted
  // from what is on screen, so it is right after an add or a delete.
  const [loadedCounts, setLoadedCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    if (isMobile) return;
    let left = false;
    for (const { key } of LISTS) {
      void callApi<{ data: LookupOption[] }>(`/api/lookups?category=${encodeURIComponent(key)}&include_inactive=true`).then((result) => {
        if (!left && result.ok) setLoadedCounts((counts) => ({ ...counts, [key]: result.data.data.length }));
      });
    }
    return () => {
      left = true;
    };
  }, [isMobile]);

  const saved = useSavedToast();
  const [newLabel, setNewLabel] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const dispatch = useAppDispatch();
  const [deleteTarget, setDeleteTarget] = useState<LookupOption | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleAdd = async () => {
    const label = newLabel.trim();
    if (!label) return;

    setAdding(true);
    setError(null);
    const result = await callApi<{ option: LookupOption }>("/api/lookups", {
      method: "POST",
      body: { category: activeCategory, label },
      fallbackError: "Failed to add option",
    });
    if (result.ok) {
      setOptions((prev) => [...prev, result.data.option]);
      // Dropdowns using this list load it again.
      dispatch(clearLookups(activeCategory));
      setNewLabel("");
      saved("Option added");
    } else {
      setError(result.error);
    }
    setAdding(false);
  };

  const handleToggleActive = async (option: LookupOption) => {
    setBusyId(option.id);
    setError(null);
    const result = await callApi<{ option: LookupOption }>("/api/lookups", {
      method: "PUT",
      body: { id: option.id, is_active: !option.is_active },
      fallbackError: "Failed to update option",
    });
    if (result.ok) {
      const updated = result.data.option;
      setOptions((prev) => prev.map((o) => (o.id === option.id ? updated : o)));
      saved(updated.is_active ? "Option shown in lists" : "Option hidden from lists");
      // Dropdowns using this list load it again.
      dispatch(clearLookups(activeCategory));
    } else {
      setError(result.error);
    }
    setBusyId(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError(null);
    const result = await callApi(`/api/lookups?id=${deleteTarget.id}`, {
      method: "DELETE",
      fallbackError: "Failed to delete",
    });
    setDeleteLoading(false);
    if (!result.ok) {
      setDeleteError(result.error);
      return;
    }
    setOptions((prev) => prev.filter((o) => o.id !== deleteTarget.id));
    saved("Option deleted");
    // Dropdowns using this list load it again.
    dispatch(clearLookups(activeCategory));
    setDeleteTarget(null);
  };

  const deleteModal = (
    <ConfirmModal
      isOpen={!!deleteTarget}
      onClose={() => {
        setDeleteTarget(null);
        setDeleteError(null);
      }}
      onConfirm={handleDelete}
      title="Delete Option"
      description={`Delete "${deleteTarget?.label}"? Records already using it keep their value, but it won't be offered again.`}
      confirmText="Delete"
      isLoading={deleteLoading}
      error={deleteError}
      phone={
        deleteTarget && {
          ...deleteWords("option", {
            name: deleteTarget.label,
            text: "Records that already use it keep it. It is not offered again.",
          }),
          icon: <SlidersIcon size={20} />,
        }
      }
    />
  );

  if (!isMobile) {
    const openList = (key: string) => {
      if (optionList.data) setLoadedCounts((counts) => ({ ...counts, [activeCategory]: options.length }));
      setActiveCategory(key);
      setNewLabel("");
      setError(null);
    };
    return (
      <>
        <ListSettingsDesktop
          active={activeCategory}
          onActive={openList}
          counts={optionList.data ? { ...loadedCounts, [activeCategory]: options.length } : loadedCounts}
          options={options}
          loading={loading}
          loadError={optionList.error}
          onRetry={optionList.reload}
          error={actionError}
          newLabel={newLabel}
          onNewLabel={setNewLabel}
          adding={adding}
          onAdd={() => void handleAdd()}
          busyId={busyId}
          onToggle={(option) => void handleToggleActive(option)}
          onDelete={setDeleteTarget}
        />
        {deleteModal}
      </>
    );
  }

  return (
    <Card>
      <CardHeader>
        <Row>
          <SlidersIcon size={18} />
          Dropdown Lists
        </Row>
        <CardDescription>
          Options behind the app&rsquo;s configurable dropdowns. New options can
          also be added directly from any dropdown that uses them. Built-in
          options can be turned off but not deleted, since existing records may
          reference them.
        </CardDescription>
      </CardHeader>

      <StyledCardContent>
        {/* Five lists don't fit a phone's width as tabs: there it is a picker. */}
          <Select value={activeCategory} onValueChange={setActiveCategory}>
            <SelectTrigger aria-label="List" data-testid="lists-picker">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LISTS.map((c) => (
                <SelectItem key={c.key} value={c.key}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

        <Box2
        >
          <Row2>
            <Input
              value={newLabel}
              disabled={adding}
              placeholder="Add an option…"
              onChange={(e) => setNewLabel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleAdd();
                }
              }}
            />
            <Button onClick={handleAdd} disabled={adding || !newLabel.trim()} loading={adding} icon={<PlusIcon size={16} />}>
              Add
            </Button>
          </Row2>

          {error && (
            <Box3>
              {error}
            </Box3>
          )}

          {loading ? (
            <LoadingRows aria-busy="true" aria-label="Loading options">
              {[60, 45, 70, 50].map((width) => (
                <Skeleton key={width} block width={`${width}%`} height="1.25rem" />
              ))}
            </LoadingRows>
          ) : optionList.error ? (
            <Button variant="outline" size="sm" onClick={optionList.reload}>
              Try again
            </Button>
          ) : options.length === 0 ? (
            <Box4>
              No options in this list yet.
            </Box4>
          ) : (
            <StyledList>
              {options.map((option) => (
                <Row3
                  key={option.id}
                >
                  <Row4>
                    <Text2
                      $optionIsActive={Boolean(option.is_active)}
                    >
                      {option.label}
                    </Text2>
                    {option.is_system && <Badge variant="outline">Built-in</Badge>}
                  </Row4>

                  <Row5>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === option.id}
                      onClick={() => handleToggleActive(option)}
                    >
                      {option.is_active ? "Turn off" : "Turn on"}
                    </Button>
                    {!option.is_system && (
                      <StyledButton
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteTarget(option)}
                        aria-label={`Delete ${option.label}`}
                        title={`Delete ${option.label}`}
                      >
                        <Trash2Icon size={14} />
                      </StyledButton>
                    )}
                  </Row5>
                </Row3>
              ))}
            </StyledList>
          )}
        </Box2>
      </StyledCardContent>

      {deleteModal}
    </Card>
  );
}
