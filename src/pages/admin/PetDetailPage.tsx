import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, ShieldCheck, ShieldX, Trash2 } from "lucide-react";
import {
  getAdminPet,
  verifyAdminPet,
  unverifyAdminPet,
  deleteAdminPet,
} from "@/services/admin";
import type { AdminPetDetail } from "@/types/admin.types";
import {
  PageHeader,
  Panel,
  Tag,
  LoadingState,
  Modal,
} from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { ROUTES, adminPaths } from "@/constants/routes";
import { fmtDate, errMessage } from "@/lib/adminFormat";

export default function PetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [detail, setDetail] = useState<AdminPetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const load = () => {
    if (!id) return;
    setLoading(true);
    getAdminPet(Number(id))
      .then(setDetail)
      .catch(() => toast.error("Failed to load pet."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleVerify = async () => {
    if (!detail) return;
    setBusy(true);
    try {
      const updated = await verifyAdminPet(detail.id);
      setDetail(updated);
      toast.success("Pet verified.");
    } catch (e) {
      toast.error(errMessage(e, "Failed to verify pet."));
    } finally {
      setBusy(false);
    }
  };

  const handleUnverify = async () => {
    if (!detail) return;
    setBusy(true);
    try {
      const updated = await unverifyAdminPet(detail.id);
      setDetail(updated);
      toast.success("Verification removed.");
    } catch (e) {
      toast.error(errMessage(e, "Failed to unverify pet."));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!detail) return;
    setBusy(true);
    try {
      await deleteAdminPet(detail.id);
      toast.success(`${detail.name} deleted.`);
      navigate(ROUTES.ADMIN_PETS);
    } catch (e) {
      toast.error(errMessage(e, "Failed to delete pet."));
      setBusy(false);
    }
  };

  if (loading) return <LoadingState />;
  if (!detail) return null;

  const isMixed = detail.mixBreeds.length > 0;
  const breedLabel = isMixed
    ? detail.mixBreeds.map((b) => b.name).join(" / ")
    : detail.breed;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.ADMIN_PETS)}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Pets
        </Button>
      </div>

      <div className="flex items-center gap-4">
        {detail.avatarUrl ? (
          <img
            src={detail.avatarUrl}
            alt=""
            className="h-16 w-16 rounded-full object-cover shrink-0 ring-2 ring-gray-100"
          />
        ) : (
          <div className="h-16 w-16 rounded-full bg-gray-100 shrink-0 ring-2 ring-gray-200" />
        )}
        <PageHeader
          title={detail.name}
          subtitle={`Pet ID ${detail.id}`}
        actions={
          <div className="flex gap-2">
            {detail.isVerified ? (
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={handleUnverify}
              >
                <ShieldX className="mr-1.5 h-4 w-4" />
                Remove verification
              </Button>
            ) : (
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                disabled={busy}
                onClick={handleVerify}
              >
                <ShieldCheck className="mr-1.5 h-4 w-4" />
                Verify
              </Button>
            )}
            <Button
              size="sm"
              className="bg-red-600 hover:bg-red-700"
              disabled={busy}
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="mr-1.5 h-4 w-4" />
              Delete
            </Button>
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
                <InfoRow label="Verification">
                  <Tag tone={detail.isVerified ? "green" : "gray"}>
                    {detail.isVerified ? "Verified" : "Unverified"}
                  </Tag>
                </InfoRow>
                <InfoRow label="Gender">{detail.gender}</InfoRow>
                <InfoRow label="Species">{detail.species}</InfoRow>
                <InfoRow label="Breed">{breedLabel}</InfoRow>
                {detail.sizeDisplayName && (
                  <InfoRow label="Size">{detail.sizeDisplayName}</InfoRow>
                )}
                {detail.coatColorDisplayName && (
                  <InfoRow label="Coat color">{detail.coatColorDisplayName}</InfoRow>
                )}
                <InfoRow label="Date of birth">{fmtDate(detail.dateOfBirth)}</InfoRow>
                <InfoRow label="Sterilization">
                  {detail.sterilizationStatus ?? "—"}
                  {detail.sterilizationDate
                    ? ` (${fmtDate(detail.sterilizationDate)})`
                    : ""}
                </InfoRow>
                <InfoRow label="Registered">{fmtDate(detail.createdAt)}</InfoRow>
              </div>
            </div>
          </Panel>

          {(detail.microchipNumber || detail.microchipLocation) && (
            <Panel>
              <div className="p-5 space-y-3">
                <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Microchip
                </h2>
                <InfoRow label="Number">{detail.microchipNumber ?? "—"}</InfoRow>
                <InfoRow label="Location">{detail.microchipLocation ?? "—"}</InfoRow>
              </div>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel>
            <div className="p-5 space-y-3">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Activity
              </h2>
              <InfoRow label="Posts">{detail.postCount.toLocaleString()}</InfoRow>
              <InfoRow label="Followers">{detail.followerCount.toLocaleString()}</InfoRow>
            </div>
          </Panel>

          <Panel>
            <div className="p-5 space-y-3">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Owners
              </h2>
              {detail.owners.map((o) => (
                <div key={o.userId} className="flex items-center justify-between gap-2">
                  <button
                    className="text-sm text-paw-orange hover:underline text-left"
                    onClick={() => navigate(adminPaths.userDetail(o.userId))}
                  >
                    {o.displayName}
                  </button>
                  {o.isPrimary && <Tag tone="orange">Primary</Tag>}
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={`Delete ${detail.name}?`}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              className="bg-red-600 hover:bg-red-700"
              disabled={busy}
              onClick={handleDelete}
            >
              Delete permanently
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600">
          This will permanently delete <strong>{detail.name}</strong> and all associated posts,
          comments, follows, and reports. This action cannot be undone.
        </p>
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
