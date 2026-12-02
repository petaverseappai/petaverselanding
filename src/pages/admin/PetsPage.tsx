import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getAdminPets } from "@/services/admin";
import type { AdminPetListItem } from "@/types/admin.types";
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
  FilterBar,
  TextField,
  SelectField,
} from "@/components/admin/ui";
import { adminPaths } from "@/constants/routes";
import { fmtDate, fmtNumber, errMessage } from "@/lib/adminFormat";
import { useDebounced } from "@/lib/useDebounced";

const VERIFIED_OPTS = [
  { value: "true", label: "Verified" },
  { value: "false", label: "Unverified" },
];

export default function PetsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search, 350);
  const [isVerified, setIsVerified] = useState("");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<AdminPetListItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, isVerified]);

  useEffect(() => {
    setLoading(true);
    getAdminPets({
      search: debouncedSearch || undefined,
      isVerified: isVerified === "" ? undefined : isVerified === "true",
      page,
      pageSize: 20,
    })
      .then((res) => {
        setItems(res.items);
        setTotalPages(res.totalPages);
        setTotalCount(res.totalCount);
      })
      .catch((e) => toast.error(errMessage(e, "Failed to load pets.")))
      .finally(() => setLoading(false));
  }, [debouncedSearch, isVerified, page]);

  return (
    <div className="space-y-6">
      <PageHeader title="Pets" subtitle="Browse and manage all registered pets." />

      <Panel>
        <div className="p-4">
          <FilterBar>
            <TextField
              value={search}
              onChange={setSearch}
              placeholder="Search name or microchip..."
              className="w-72"
            />
            <SelectField
              value={isVerified}
              onChange={setIsVerified}
              options={VERIFIED_OPTS}
              placeholder="Any verification"
            />
          </FilterBar>
        </div>

        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState>No pets match these filters.</EmptyState>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Pet</TH>
                <TH>Species / Breed</TH>
                <TH>Gender</TH>
                <TH>Owners</TH>
                <TH>Posts</TH>
                <TH>Followers</TH>
                <TH>Verified</TH>
                <TH>Registered</TH>
              </TR>
            </THead>
            <TBody>
              {items.map((pet) => (
                <TR key={pet.id} onClick={() => navigate(adminPaths.petDetail(pet.id))}>
                  <TD>
                    <div className="flex items-center gap-3">
                      {pet.avatarUrl ? (
                        <img
                          src={pet.avatarUrl}
                          alt=""
                          className="h-8 w-8 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-gray-100 shrink-0" />
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{pet.name}</p>
                        <p className="text-xs text-gray-400">ID {pet.id}</p>
                      </div>
                    </div>
                  </TD>
                  <TD>
                    <p className="text-gray-700">{pet.species}</p>
                    <p className="text-xs text-gray-400">{pet.breed}</p>
                  </TD>
                  <TD className="text-gray-700">{pet.gender}</TD>
                  <TD className="text-gray-700">{pet.ownerCount}</TD>
                  <TD className="text-gray-700">{fmtNumber(pet.postCount)}</TD>
                  <TD className="text-gray-700">{fmtNumber(pet.followerCount)}</TD>
                  <TD>
                    <Tag tone={pet.isVerified ? "green" : "gray"}>
                      {pet.isVerified ? "Verified" : "Unverified"}
                    </Tag>
                  </TD>
                  <TD className="whitespace-nowrap text-gray-500">{fmtDate(pet.createdAt)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
        <Pagination page={page} totalPages={totalPages} totalCount={totalCount} onChange={setPage} />
      </Panel>
    </div>
  );
}
