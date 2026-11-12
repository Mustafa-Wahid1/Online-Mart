"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { HelpCircle, Plus, Search, Pencil, Trash2 } from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-shell";
import { DataTable } from "@/components/admin/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import * as api from "@/lib/networking/client";
import type { AdminFaq } from "@/lib/networking/client";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { errMsg } from "@/lib/api-error";

const CATEGORIES = ["Orders", "Shipping", "Payments", "Returns", "Account"] as const;

const emptyForm = {
  question: "",
  answer: "",
  category: "Orders" as const,
  order: 0,
  isActive: true,
};

export default function AdminFaqsPage() {
  const ready = useAuthReady();
  const qc = useQueryClient();
  const [category, setCategory] = useState("ALL");
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AdminFaq | null>(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    const t = setTimeout(() => {
      setTerm(q);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const faqs = useQuery({
    queryKey: ["admin", "faqs", { category, q: term, page }],
    queryFn: () => api.adminListFaqs({ category, q: term, page, limit: 20 }),
    enabled: ready,
  });

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        return api.adminUpdateFaq(editing.id, form);
      }
      return api.adminCreateFaq(form);
    },
    onSuccess: () => {
      toast.success(editing ? "FAQ updated" : "FAQ created");
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
      qc.invalidateQueries({ queryKey: ["admin", "faqs"] });
    },
    onError: (e) => toast.error("Save failed", { description: errMsg(e) }),
  });

  const toggle = useMutation({
    mutationFn: (id: string) => api.adminToggleFaq(id),
    onSuccess: () => {
      toast.success("Status updated");
      qc.invalidateQueries({ queryKey: ["admin", "faqs"] });
    },
    onError: (e) => toast.error("Update failed", { description: errMsg(e) }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.adminDeleteFaq(id),
    onSuccess: () => {
      toast.success("FAQ deleted");
      qc.invalidateQueries({ queryKey: ["admin", "faqs"] });
    },
    onError: (e) => toast.error("Delete failed", { description: errMsg(e) }),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (f: AdminFaq) => {
    setEditing(f);
    setForm({
      question: f.question,
      answer: f.answer,
      category: f.category,
      order: f.order,
      isActive: f.isActive,
    });
    setOpen(true);
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <AdminTitle title="FAQs" subtitle="Manage frequently asked questions shown on the storefront." />
        <Button onClick={openCreate} size="sm">
          <Plus className="size-4" /> Add FAQ
        </Button>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search question or answer"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select
          className="w-full sm:w-52"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>

      <QueryBoundary
        q={faqs}
        skeleton={
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        }
        isEmpty={(d) => d.data.length === 0}
        empty={
          <EmptyState
            icon={HelpCircle}
            title="No FAQs yet"
            description="Create your first FAQ to help customers."
          />
        }
      >
        {(d) => (
          <div>
            <DataTable
              className="text-xs [&_th]:px-2.5 [&_th]:py-2.5 [&_td]:px-2.5 [&_td]:py-2"
              head={["Question", "Category", "Order", "Active", "Actions"]}
            >
              {d.data.map((f) => (
                <tr key={f.id} className="text-xs">
                  <td className="max-w-[280px]">
                    <p className="truncate font-semibold">{f.question}</p>
                  </td>
                  <td>{f.category}</td>
                  <td>{f.order}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => toggle.mutate(f.id)}
                      className="focus:outline-none"
                    >
                      <Badge
                        variant="secondary"
                        className={cn(
                          "cursor-pointer text-[10px]",
                          f.isActive ? "bg-emerald-500/15 text-emerald-700" : "bg-muted text-muted-foreground",
                        )}
                      >
                        {f.isActive ? "Active" : "Hidden"}
                      </Badge>
                    </button>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(f)}>
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-destructive"
                        onClick={() => {
                          if (confirm("Delete this FAQ?")) remove.mutate(f.id);
                        }}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </DataTable>
            <Pagination page={d.meta.page} totalPages={d.meta.totalPages} onChange={setPage} />
          </div>
        )}
      </QueryBoundary>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit FAQ" : "Add FAQ"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Question</label>
              <Input
                value={form.question}
                onChange={(e) => setForm((s) => ({ ...s, question: e.target.value }))}
                placeholder="What is your return policy?"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Answer</label>
              <Textarea
                value={form.answer}
                onChange={(e) => setForm((s) => ({ ...s, answer: e.target.value }))}
                rows={5}
                placeholder="Write a clear answer..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium">Category</label>
                <Select
                  value={form.category}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, category: e.target.value as typeof form.category }))
                  }
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium">Order</label>
                <Input
                  type="number"
                  min={0}
                  value={form.order}
                  onChange={(e) => setForm((s) => ({ ...s, order: Number(e.target.value) || 0 }))}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((s) => ({ ...s, isActive: e.target.checked }))}
              />
              Active (visible on storefront)
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button disabled={save.isPending || !form.question.trim() || !form.answer.trim()} onClick={() => save.mutate()}>
              {editing ? "Save changes" : "Create FAQ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
