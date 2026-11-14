"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DiscountTable from "@/components/admin/discounts/DiscountTable";
import DiscountFormModal from "@/components/admin/discounts/DiscountFormModal";
import {
  useListDiscountsQuery,
  IDiscountFilters,
  IDiscount,
  DiscountKind,
} from "@/app/redux/fetchers/discount/discountApi";

type KindFilter = "ALL" | DiscountKind;
type ActiveFilter = "ALL" | "true" | "false";

export default function DiscountsPage() {
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState<KindFilter>("ALL");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("ALL");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<IDiscount | undefined>(undefined);

  const filters: IDiscountFilters = {
    ...(search ? { search } : {}),
    ...(kindFilter !== "ALL" ? { kind: kindFilter } : {}),
    ...(activeFilter !== "ALL" ? { active: activeFilter === "true" } : {}),
  };

  const { data, isLoading } = useListDiscountsQuery(filters);

  const items = data?.data?.items ?? [];

  const openCreate = () => {
    setEditingDiscount(undefined);
    setModalOpen(true);
  };

  const openEdit = (item: IDiscount) => {
    setEditingDiscount(item);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingDiscount(undefined);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Discounts</h1>
        <Button onClick={openCreate}>Create discount</Button>
      </div>

      {/* Filter row */}
      <div className="flex flex-wrap gap-3 items-center">
        <Input
          placeholder="Search by name or code…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-60"
        />

        <Select
          value={kindFilter}
          onValueChange={(v) => setKindFilter(v as KindFilter)}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Kind" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All kinds</SelectItem>
            <SelectItem value="COUPON">Coupon</SelectItem>
            <SelectItem value="AUTO_SALE">Auto Sale</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={activeFilter}
          onValueChange={(v) => setActiveFilter(v as ActiveFilter)}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="true">Active</SelectItem>
            <SelectItem value="false">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <DiscountTable items={items} loading={isLoading} onEdit={openEdit} />

      {/* Create / Edit modal */}
      <DiscountFormModal
        open={modalOpen}
        onClose={closeModal}
        editing={editingDiscount}
      />
    </div>
  );
}
