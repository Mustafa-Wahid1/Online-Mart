"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Mail, Archive, Check, Eye, Reply, Send } from "lucide-react";
import Link from "next/link";
import { AdminTitle } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/lib/routes";
import { cn, fmtDate } from "@/lib/utils";
import * as api from "@/lib/networking/client";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { errMsg } from "@/lib/api-error";

const STATUS_STYLE: Record<string, string> = {
  NEW: "bg-blue-500/15 text-blue-700",
  READ: "bg-muted text-muted-foreground",
  REPLIED: "bg-emerald-500/15 text-emerald-700",
  ARCHIVED: "bg-muted text-muted-foreground",
};

export default function AdminContactDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const ready = useAuthReady();
  const [replyText, setReplyText] = useState("");
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);

  const msg = useQuery({
    queryKey: ["admin", "contact", id],
    queryFn: () => api.adminGetContact(id),
    enabled: ready && !!id,
  });

  const update = useMutation({
    mutationFn: (status: "NEW" | "READ" | "REPLIED" | "ARCHIVED") =>
      api.adminUpdateContactStatus(id, { status }),
    onSuccess: (_data, status) => {
      toast.success(
        status === "ARCHIVED"
          ? "Message archived"
          : status === "REPLIED"
          ? "Marked as replied"
          : "Status updated"
      );
      qc.invalidateQueries({ queryKey: ["admin", "contact", id] });
      qc.invalidateQueries({ queryKey: ["admin", "contacts"] });
      if (status === "ARCHIVED") {
        setTimeout(() => router.push(routes.admin.contactMessages), 500);
      }
    },
    onError: (e) => toast.error("Update failed", { description: errMsg(e) }),
  });

  const sendReply = useMutation({
    mutationFn: (message: string) => api.adminSendContactReply(id, message),
    onSuccess: (data) => {
      if (data.emailStatus === "SENT") {
        toast.success("Reply emailed to customer");
      } else if (data.emailStatus === "NOT_CONFIGURED") {
        toast.warning("Reply saved, but email is not configured");
      } else if (data.emailStatus === "FAILED") {
        toast.error("Reply saved, but email failed to send", {
          description: "Check SMTP settings or try again.",
        });
      } else {
        toast.success("Reply saved");
      }
      setReplyText("");
      qc.invalidateQueries({ queryKey: ["admin", "contact", id] });
      qc.invalidateQueries({ queryKey: ["admin", "contacts"] });
    },
    onError: (e) => toast.error("Reply failed", { description: errMsg(e) }),
  });

  const handleSendReply = () => {
    const text = replyText.trim();
    if (!text) {
      toast.error("Please write a reply first");
      return;
    }
    sendReply.mutate(text);
  };

  const handleMailto = () => {
    if (!msg.data) return;
    const subject = encodeURIComponent(`Re: ${msg.data.subject}`);
    const body = encodeURIComponent(
      replyText.trim()
        ? `${replyText}\n\n---\nOriginal message:\n${msg.data.message}`
        : `Hi ${msg.data.name},\n\nThank you for contacting us.\n\n---\nOriginal message:\n${msg.data.message}`
    );
    window.open(`mailto:${msg.data.email}?subject=${subject}&body=${body}`, "_blank");
  };

  if (msg.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-60 w-full" />
      </div>
    );
  }

  if (msg.isError || !msg.data) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">Message not found</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href={routes.admin.contactMessages}>Back to Messages</Link>
        </Button>
      </div>
    );
  }

  const m = msg.data;
  const isArchived = m.status === "ARCHIVED";

  return (
    <>
      <div className="mb-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2">
          <Link href={routes.admin.contactMessages}>
            <ArrowLeft className="size-4" /> Back
          </Link>
        </Button>
        <AdminTitle title={m.subject || "Contact Message"} subtitle={`From ${m.name} · ${fmtDate(m.createdAt)}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main message */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardTitle className="mb-4">Message</CardTitle>
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.message}</p>
          </Card>

          {m.adminReply && (
            <Card>
              <CardTitle className="mb-2 text-emerald-700">Your Reply</CardTitle>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.adminReply}</p>
              {m.repliedAt && (
                <p className="mt-2 text-xs text-muted-foreground">Sent {fmtDate(m.repliedAt)}</p>
              )}
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status card */}
          <Card>
            <CardTitle className="mb-4">Status</CardTitle>
            <div className="space-y-4">
              <Badge variant="secondary" className={cn("text-xs", STATUS_STYLE[m.status] || "")}>
                {m.status}
              </Badge>

              {!isArchived && (
                <div className="flex flex-col gap-2">
                  {m.status === "NEW" && (
                    <Button
                      disabled={update.isPending}
                      loading={update.isPending && update.variables === "READ"}
                      onClick={() => update.mutate("READ")}
                    >
                      <Eye className="size-4" /> Mark as Read
                    </Button>
                  )}

                  {(m.status === "NEW" || m.status === "READ") && (
                    <Button
                      disabled={update.isPending}
                      loading={update.isPending && update.variables === "REPLIED"}
                      onClick={() => update.mutate("REPLIED")}
                    >
                      <Check className="size-4" /> Mark as Replied
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    disabled={update.isPending}
                    onClick={() => setShowArchiveConfirm(true)}
                  >
                    <Archive className="size-4" /> Archive
                  </Button>
                </div>
              )}

              {isArchived && (
                <Button
                  variant="outline"
                  disabled={update.isPending}
                  onClick={() => update.mutate("READ")}
                >
                  Unarchive (Mark as Read)
                </Button>
              )}
            </div>
          </Card>

          {/* Reply card */}
          {!isArchived && (
            <Card>
              <CardTitle className="mb-4 flex items-center gap-2">
                <Reply className="size-4" /> Reply to Customer
              </CardTitle>
              <div className="space-y-3">
                <Textarea
                  placeholder="Write your reply to the customer..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={5}
                  className="min-h-[120px]"
                />
                <Button
                  className="w-full"
                  disabled={sendReply.isPending || !replyText.trim()}
                  loading={sendReply.isPending}
                  onClick={handleSendReply}
                >
                  <Send className="size-4" /> Send Reply
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleMailto}
                >
                  <Mail className="size-4" /> Open in Email Client
                </Button>
                <p className="text-xs text-muted-foreground">
                  “Send Reply” emails the customer from the store and marks the message as Replied.
                </p>
              </div>
            </Card>
          )}

          {/* Contact info */}
          <Card>
            <CardTitle className="mb-4">Contact Info</CardTitle>
            <div className="space-y-1 text-sm">
              <p className="font-semibold">{m.name}</p>
              <p className="text-muted-foreground break-all">{m.email}</p>
              {m.phone && <p className="text-muted-foreground">{m.phone}</p>}
              <p className="pt-2 text-xs text-muted-foreground">Received {fmtDate(m.createdAt)}</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Archive confirmation */}
      {showArchiveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-sm rounded-xl border bg-card p-6 shadow-xl">
            <h3 className="mb-2 text-lg font-semibold">Archive this message?</h3>
            <p className="mb-5 text-sm text-muted-foreground">
              It will move to the Archived filter. You can unarchive it later.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowArchiveConfirm(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={update.isPending}
                onClick={() => {
                  setShowArchiveConfirm(false);
                  update.mutate("ARCHIVED");
                }}
              >
                Archive
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
