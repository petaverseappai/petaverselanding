import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, ShieldCheck, ShieldX, Ban, RotateCcw } from "lucide-react";
import {
  getSitter,
  approveSitter,
  rejectSitter,
  suspendSitter,
  reinstateSitter,
  getLookupsByType,
  getLookupItems,
} from "@/services/admin";
import type { AdminSitterDetail, SitterStatus, LookupItem } from "@/types/admin.types";
import {
  PageHeader,
  Panel,
  Tag,
  LoadingState,
  Modal,
  Textarea,
  Field,
} from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { fmtDate, fmtDateTime, errMessage } from "@/lib/adminFormat";
import type { Tone } from "@/components/admin/ui";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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

type ActionModal = "reject" | "suspend" | null;

export default function SitterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [detail, setDetail] = useState<AdminSitterDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [servicesMap, setServicesMap] = useState<Record<number, string>>({});
  const [speciesMap, setSpeciesMap] = useState<Record<number, string>>({});
  const [sizesMap, setSizesMap] = useState<Record<number, string>>({});

  const [actionModal, setActionModal] = useState<ActionModal>(null);
  const [reason, setReason] = useState("");

  const toMap = (items: LookupItem[]) =>
    Object.fromEntries(items.map((i) => [i.id, i.name]));

  const load = () => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      getSitter(Number(id)),
      getLookupsByType("services"),
      getLookupsByType("species"),
      getLookupItems("petsizes", { pageSize: 100 }),
    ])
      .then(([sitter, services, species, sizes]) => {
        setDetail(sitter);
        setServicesMap(toMap(services));
        setSpeciesMap(toMap(species));
        setSizesMap(toMap(sizes.items));
      })
      .catch(() => toast.error("Failed to load sitter."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleApprove = async () => {
    if (!detail) return;
    setBusy(true);
    try {
      await approveSitter(detail.profile.id);
      toast.success("Sitter approved.");
      load();
    } catch (e) {
      toast.error(errMessage(e, "Failed to approve sitter."));
    } finally {
      setBusy(false);
    }
  };

  const handleReinstate = async () => {
    if (!detail) return;
    setBusy(true);
    try {
      await reinstateSitter(detail.profile.id);
      toast.success("Sitter reinstated.");
      load();
    } catch (e) {
      toast.error(errMessage(e, "Failed to reinstate sitter."));
    } finally {
      setBusy(false);
    }
  };

  const handleReasonAction = async () => {
    if (!detail || !reason.trim()) return;
    setBusy(true);
    try {
      if (actionModal === "reject") {
        await rejectSitter(detail.profile.id, reason.trim());
        toast.success("Sitter rejected.");
      } else if (actionModal === "suspend") {
        await suspendSitter(detail.profile.id, reason.trim());
        toast.success("Sitter suspended.");
      }
      setActionModal(null);
      setReason("");
      load();
    } catch (e) {
      toast.error(errMessage(e, "Action failed."));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingState />;
  if (!detail) return null;

  const { profile, reports } = detail;
  const status = profile.status;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(ROUTES.ADMIN_SITTERS)}
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Sitters
        </Button>
      </div>

      <div className="flex items-center gap-4">
        {profile.user.avatarUrl ? (
          <img
            src={profile.user.avatarUrl}
            alt=""
            className="h-16 w-16 rounded-full object-cover shrink-0 ring-2 ring-gray-100"
          />
        ) : (
          <div className="h-16 w-16 rounded-full bg-gray-100 shrink-0 ring-2 ring-gray-200" />
        )}
        <PageHeader
          title={`${profile.user.firstName} ${profile.user.lastName}`}
          subtitle={`Sitter ID ${profile.id}`}
        actions={
          <div className="flex gap-2">
            {(status === "pending") && (
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                disabled={busy}
                onClick={handleApprove}
              >
                <ShieldCheck className="mr-1.5 h-4 w-4" />
                Approve
              </Button>
            )}
            {(status === "suspended" || status === "rejected") && (
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                disabled={busy}
                onClick={handleReinstate}
              >
                <RotateCcw className="mr-1.5 h-4 w-4" />
                Reinstate
              </Button>
            )}
            {(status === "pending" || status === "active" || status === "paused") && (
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => { setReason(""); setActionModal("reject"); }}
              >
                <ShieldX className="mr-1.5 h-4 w-4" />
                Reject
              </Button>
            )}
            {(status === "active" || status === "paused" || status === "pending") && (
              <Button
                size="sm"
                className="bg-red-600 hover:bg-red-700"
                disabled={busy}
                onClick={() => { setReason(""); setActionModal("suspend"); }}
              >
                <Ban className="mr-1.5 h-4 w-4" />
                Suspend
              </Button>
            )}
          </div>
        }
      />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Panel>
            <div className="p-5 space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Profile
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <InfoRow label="Status">
                  <Tag tone={sitterStatusTone(status)}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </Tag>
                </InfoRow>
                <InfoRow label="Available now">
                  <Tag tone={profile.isAvailableNow ? "green" : "gray"}>
                    {profile.isAvailableNow ? "Yes" : "No"}
                  </Tag>
                </InfoRow>
                <InfoRow label="Rating">
                  {profile.rating != null ? profile.rating.toFixed(1) : "—"}
                </InfoRow>
                <InfoRow label="Distance">
                  {profile.distanceKm != null ? `${profile.distanceKm.toFixed(1)} km` : "—"}
                </InfoRow>
                <InfoRow label="Submitted">{fmtDateTime(profile.createdAt)}</InfoRow>
              </div>
              {profile.bio && (
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1">Bio</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{profile.bio}</p>
                </div>
              )}
              {profile.adminNote && (
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                  <p className="text-xs font-medium text-amber-700 mb-1">Admin note</p>
                  <p className="text-sm text-amber-800">{profile.adminNote}</p>
                </div>
              )}
            </div>
          </Panel>

          <Panel>
            <div className="p-5 space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Services & Preferences
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <InfoRow label="City">{profile.city ?? "—"}</InfoRow>
                <InfoRow label="Member since">{profile.memberSinceYear ?? "—"}</InfoRow>
                <InfoRow label="Reviews">{profile.reviewCount}</InfoRow>
                <InfoRow label="Max pets">{profile.maxPets ?? "—"}</InfoRow>
                <InfoRow label="Pricing">
                  {profile.pricing
                    ? profile.pricing.minPrice === 0 && profile.pricing.maxPrice === 0
                      ? "Free"
                      : `${profile.pricing.minPrice}–${profile.pricing.maxPrice} ${profile.pricing.currency}`
                    : "—"}
                </InfoRow>
              </div>
              {profile.services.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-2">Services</p>
                  <div className="flex flex-wrap gap-1">
                    {profile.services.map((id) => (
                      <Tag key={id} tone="blue">{servicesMap[id] ?? `#${id}`}</Tag>
                    ))}
                  </div>
                </div>
              )}
              {profile.acceptedSpeciesIds.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-2">Accepted species</p>
                  <div className="flex flex-wrap gap-1">
                    {profile.acceptedSpeciesIds.map((id) => (
                      <Tag key={id} tone="orange">{speciesMap[id] ?? `#${id}`}</Tag>
                    ))}
                  </div>
                </div>
              )}
              {profile.acceptedSizeIds.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-2">Accepted sizes</p>
                  <div className="flex flex-wrap gap-1">
                    {profile.acceptedSizeIds.map((id) => (
                      <Tag key={id} tone="gray">{sizesMap[id] ?? `#${id}`}</Tag>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Panel>

          <Panel>
            <div className="p-5 space-y-3">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Availability
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-center">
                  <thead>
                    <tr>
                      <th className="py-1 pr-3 text-left text-xs font-medium text-gray-400 uppercase">Day</th>
                      <th className="py-1 px-3 text-xs font-medium text-gray-400 uppercase">Morning</th>
                      <th className="py-1 px-3 text-xs font-medium text-gray-400 uppercase">Afternoon</th>
                      <th className="py-1 px-3 text-xs font-medium text-gray-400 uppercase">Evening</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {profile.availability.map((slot) => (
                      <tr key={slot.dayOfWeek}>
                        <td className="py-2 pr-3 text-left font-medium text-gray-700">{DAYS[slot.dayOfWeek]}</td>
                        <td className="py-2 px-3"><Dot on={slot.morning} /></td>
                        <td className="py-2 px-3"><Dot on={slot.afternoon} /></td>
                        <td className="py-2 px-3"><Dot on={slot.evening} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Panel>

          {profile.photoUrls.length > 0 && (
            <Panel>
              <div className="p-5 space-y-3">
                <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Photos ({profile.photoUrls.length})
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  {profile.photoUrls.map((url) => (
                    <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                      <img
                        src={url}
                        alt=""
                        className="h-28 w-full rounded-lg object-cover hover:opacity-90 transition-opacity"
                      />
                    </a>
                  ))}
                </div>
              </div>
            </Panel>
          )}

          {reports.length > 0 && (
            <Panel>
              <div className="p-5 space-y-3">
                <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Reports ({reports.length})
                </h2>
                <div className="divide-y divide-gray-100">
                  {reports.map((r) => (
                    <div key={r.id} className="py-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900">{r.reporterName}</span>
                        <span className="text-xs text-gray-400">{fmtDate(r.createdAt)}</span>
                      </div>
                      <Tag tone="red">{r.reason}</Tag>
                      {r.note && (
                        <p className="mt-1 text-sm text-gray-600">{r.note}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel>
            <div className="p-5 space-y-3">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Account
              </h2>
              <InfoRow label="Account age">{detail.accountAgeDays} days</InfoRow>
              <InfoRow label="Phone verified">
                <Tag tone={detail.phoneVerified ? "green" : "red"}>
                  {detail.phoneVerified ? "Yes" : "No"}
                </Tag>
              </InfoRow>
              <InfoRow label="Pets">{detail.petCount}</InfoRow>
              <InfoRow label="Active suspension">
                <Tag tone={detail.hasActiveSuspension ? "red" : "gray"}>
                  {detail.hasActiveSuspension ? "Yes" : "No"}
                </Tag>
              </InfoRow>
            </div>
          </Panel>
        </div>
      </div>

      <Modal
        open={actionModal !== null}
        onClose={() => setActionModal(null)}
        title={actionModal === "reject" ? "Reject sitter" : "Suspend sitter"}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setActionModal(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              className={actionModal === "suspend" ? "bg-red-600 hover:bg-red-700" : undefined}
              disabled={busy || !reason.trim()}
              onClick={handleReasonAction}
            >
              {actionModal === "reject" ? "Reject" : "Suspend"}
            </Button>
          </>
        }
      >
        <Field label="Reason (sent to sitter)">
          <Textarea
            value={reason}
            onChange={setReason}
            placeholder="Explain why..."
            rows={3}
          />
        </Field>
      </Modal>
    </div>
  );
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm text-gray-900">{children}</span>
    </div>
  );
}

function Dot({ on }: { on: boolean }) {
  return (
    <span
      className={`inline-block h-2.5 w-2.5 rounded-full ${on ? "bg-green-500" : "bg-gray-200"}`}
    />
  );
}
