"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, Search, Archive } from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-shell";
import { DataTable } from "@/components/admin/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { routes } from "@/lib/routes";
import { cn, fmtDate } from "@/lib/utils";
import * as api from "@/lib/networking/client";
import { useAuthReady } from "@/hooks/use-auth-ready";

const STATUS_STYLE: Record<string, string> = {
  NEW: "bg-blue-500/15 text-blue-700",
  READ: "bg-muted text-muted-foreground",
  REPLIED: "bg-emerald-500/15 text-emerald-700",
  ARCHIVED: "bg-muted text-muted-foreground",
};

export default function AdminContactMessagesPage() {
  const ready = useAuthReady();
  const [status, setStatus] = useState("ALL");
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setTerm(q);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const messages = useQuery({
    queryKey: ["admin", "contacts", { status, q: term, page }],
    queryFn: () => api.adminListContacts({ status, q: term, page, limit: 20 }),
    enabled: ready,
  });

  return (
    <>
      <AdminTitle
        title="Contact Messages"
        subtitle="Messages submitted from the contact form. Use Archive to move resolved messages out of the main list."
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search name, email or subject"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select
          className="w-full sm:w-52"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">All statuses</option>
          <option value="NEW">New</option>
          <option value="READ">Read</option>
          <option value="REPLIED">Replied</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
      </div>

      <QueryBoundary
        q={messages}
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
            icon={status === "ARCHIVED" ? Archive : MessageSquare}
            title={status === "ARCHIVED" ? "No archived messages" : "No messages"}
            description={
              status === "ARCHIVED"
                ? "Archived messages will appear here."
                : "Try another status or search term."
            }
          />
        }
      >
        {(d) => (
          <div>
            <DataTable
              className="text-xs [&_th]:px-2.5 [&_th]:py-2.5 [&_td]:px-2.5 [&_td]:py-2"
              head={["Name", "Email", "Subject", "Status", "Date"]}
            >
              {d.data.map((m) => (
                <tr
                  key={m.id}
                  className={cn(
                    "text-xs",
                    m.status === "NEW" && "bg-blue-500/5 font-medium",
                    m.status === "ARCHIVED" && "opacity-60"
                  )}
                >
                  <td>
                    <Link
                      href={routes.admin.contactMessage(m.id)}
                      className="font-semibold text-primary hover:underline"
                    >
                      {m.name}
                    </Link>
                  </td>
                  <td className="max-w-[160px] truncate">{m.email}</td>
                  <td className="max-w-[200px] truncate">{m.subject}</td>
                  <td>
                    <Badge variant="secondary" className={cn("text-[10px]", STATUS_STYLE[m.status])}>
                      {m.status}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap text-muted-foreground">{fmtDate(m.createdAt)}</td>
                </tr>
              ))}
            </DataTable>
            <Pagination page={d.meta.page} totalPages={d.meta.totalPages} onChange={setPage} />
          </div>
        )}
      </QueryBoundary>
    </>
  );
}
