import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getSitters } from "@/services/admin";
import type { SitterListItem, SitterStatus } from "@/types/admin.types";
import {
  PageHeader,
  Panel,
  Table,
  THead,
  TBody,
  TH,
  TR,
  TD,
  Tag,
  Pagination,
  EmptyState,
  LoadingState,
} from "@/components/admin/ui";
import { adminPaths } from "@/constants/routes";
import { fmtDateTime, errMessage } from "@/lib/adminFormat";
import type { Tone } from "@/components/admin/ui";

type TabStatus = SitterStatus | "";

const TABS: { label: string; value: TabStatus }[] = [
  { label: "Pending", value: "pending" },
  { label: "Active", value: "active" },
  { label: "Paused", value: "paused" },
  { label: "Suspended", value: "suspended" },
  { label: "Rejected", value: "rejected" },
  { label: "Withdrawn", value: "withdrawn" },
  { label: "All", value: "" },
];

function sitterStatusTone(status: SitterStatus): Tone {
  switch (status) {
    case "active": return "green";
    case "pending": return "amber";
    case "paused": return "blue";
    case "suspended": return "red";
    case "rejected": return "red";
    case "withdrawn": return "gray";
    default: return "gray";
  }
}

export default function SittersPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabStatus>("pending");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<SitterListItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [tab]);

  useEffect(() => {
    setLoading(true);
    getSitters({ status: tab || undefined, page, pageSize: 20 })
      .then((res) => {
        setItems(res.items);
        setTotalPages(res.totalPages);
        setTotalCount(res.totalCount);
      })
      .catch((e) => toast.error(errMessage(e, "Failed to load sitters.")))
      .finally(() => setLoading(false));
  }, [tab, page]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pet Sitters"
        subtitle="Review and moderate pet sitter applications."
      />

      <div className="flex gap-1 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === t.value
                ? "border-paw-orange text-paw-orange"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Panel>
        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState>No sitters match this filter.</EmptyState>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Name</TH>
                <TH>Status</TH>
                <TH>Available</TH>
                <TH>Rating</TH>
                <TH>Admin note</TH>
                <TH>Submitted</TH>
              </TR>
            </THead>
            <TBody>
              {items.map((s) => (
                <TR key={s.id} onClick={() => navigate(adminPaths.sitterDetail(s.id))}>
                  <TD className="font-medium text-gray-900">{s.user.firstName} {s.user.lastName}</TD>
                  <TD>
                    <Tag tone={sitterStatusTone(s.status)}>
                      {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                    </Tag>
                  </TD>
                  <TD>
                    <Tag tone={s.isAvailableNow ? "green" : "gray"}>
                      {s.isAvailableNow ? "Yes" : "No"}
                    </Tag>
                  </TD>
                  <TD>{s.rating != null ? s.rating.toFixed(1) : "—"}</TD>
                  <TD className="max-w-xs truncate text-gray-500 text-sm">
                    {s.adminNote ?? "—"}
                  </TD>
                  <TD className="whitespace-nowrap text-gray-500">
                    {fmtDateTime(s.createdAt)}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
        <Pagination
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          onChange={setPage}
        />
      </Panel>
    </div>
  );
}
