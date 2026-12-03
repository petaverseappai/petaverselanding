import { api } from "@/services/axios";
import { MediaCategory } from "@/constants/mediaCategory";
import type { AuthResponse } from "@/types/auth.types";
import type {
  PagedResult,
  WaitlistResponse,
  WaitlistEntry,
  DashboardSummary,
  TimeseriesResponse,
  TimeseriesMetric,
  TimeseriesRange,
  TimeseriesBucket,
  ReportListItem,
  ReportDetail,
  ResolveReportRequest,
  ModerationStats,
  ReportTargetType,
  UserListItem,
  UserDetail,
  UserPet,
  LookupType,
  LookupItem,
  LookupWriteRequest,
  LookupImportResult,
  AdoptionListing,
  AdoptionRequestItem,
  AdoptionRequesterStat,
  LostFoundReport,
  CommunityListItem,
  CommunityDetail,
  CommunityUpdateRequest,
  CommunityContentResult,
  PostListItem,
  BroadcastRequest,
  BroadcastResponse,
  AuditEntry,
  RecurringJob,
  HealthResponse,
  AppConfig,
  FeedAnalytics,
  FeedEngagement,
  PetHealthAnalytics,
  ServicesAnalytics,
  ChatAnalytics,
  MediaAnalytics,
  NotificationsAnalytics,
  ServiceProviderListItem,
  ServiceProviderDetail,
  ServiceProviderWrite,
  ServiceProviderBranch,
  ServiceProviderHour,
  Category,
  OtpSummary,
  OtpPrefixMetric,
  OtpAbuseReport,
  OtpState,
  OtpProviderBalance,
  LegalVersionEntry,
  AwsDashboard,
  AdminRatingItem,
  AdminRatingSummary,
  RatingFlag,
  RatingSort,
  VisionProfile,
  VisionProfileWrite,
  PageListItem,
  PageDetail,
  PageWrite,
  SitterPage,
  AdminSitterDetail,
  AdminPetListItem,
  AdminPetDetail,
  AdminPetUpdateRequest,
} from "@/types/admin.types";

// Re-export types used in community and service provider pages
export type { LookupItem };
export type { CommunityListItem, CommunityDetail, CommunityUpdateRequest, CommunityContentResult };
export type { VisionProfile, VisionProfileWrite };
export type {
  ServiceProviderListItem,
  ServiceProviderDetail,
  ServiceProviderWrite,
  ServiceProviderBranch,
  ServiceProviderHour,
  Category,
};

// ---------------------------------------------------------------------------
// Auth (§2)
// ---------------------------------------------------------------------------

/** Shared web login: succeeds for Admin or ServiceProvider accounts; route by the returned roles. */
export async function portalLogin(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/portal-login", { email, password });
  return data;
}

export async function changePassword(
  oldPassword: string,
  newPassword: string,
): Promise<void> {
  await api.post("/auth/change-password", { oldPassword, newPassword });
}

// ---------------------------------------------------------------------------
// Helper: strip undefined/empty params so they don't hit the wire
// ---------------------------------------------------------------------------

function params(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== null && v !== "") out[k] = v;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Dashboard (§3)
// ---------------------------------------------------------------------------

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await api.get<DashboardSummary>("/admin/dashboard/summary");
  return data;
}

export async function getDashboardTimeseries(query: {
  metric: TimeseriesMetric;
  range: TimeseriesRange;
  bucket: TimeseriesBucket;
}): Promise<TimeseriesResponse> {
  const { data } = await api.get<TimeseriesResponse>("/admin/dashboard/timeseries", {
    params: query,
  });
  return data;
}

// ---------------------------------------------------------------------------
// Moderation (§4)
// ---------------------------------------------------------------------------

export async function getModerationReports(query: {
  status?: number;
  reason?: number;
  targetType?: ReportTargetType;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<ReportListItem>> {
  const { data } = await api.get<PagedResult<ReportListItem>>("/admin/moderation/reports", {
    params: params(query),
  });
  return data;
}

export async function getModerationReport(id: number): Promise<ReportDetail> {
  const { data } = await api.get<ReportDetail>(`/admin/moderation/reports/${id}`);
  return data;
}

export async function claimReport(id: number): Promise<ReportDetail> {
  const { data } = await api.post<ReportDetail>(`/admin/moderation/reports/${id}/claim`);
  return data;
}

export async function resolveReport(
  id: number,
  body: ResolveReportRequest,
): Promise<ReportDetail> {
  const { data } = await api.post<ReportDetail>(
    `/admin/moderation/reports/${id}/resolve`,
    body,
  );
  return data;
}

export async function getModerationStats(): Promise<ModerationStats> {
  const { data } = await api.get<ModerationStats>("/admin/moderation/stats");
  return data;
}

// ---------------------------------------------------------------------------
// Users (§5)
// ---------------------------------------------------------------------------

export async function getUsers(query: {
  search?: string;
  role?: string;
  status?: string;
  verified?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<UserListItem>> {
  const { data } = await api.get<PagedResult<UserListItem>>("/admin/users", {
    params: params(query),
  });
  return data;
}

export async function getUser(id: string): Promise<UserDetail> {
  const { data } = await api.get<UserDetail>(`/admin/users/${id}`);
  return data;
}

export async function getUserPets(
  id: string,
  query: { page?: number; pageSize?: number } = {},
): Promise<PagedResult<UserPet>> {
  const { data } = await api.get<PagedResult<UserPet>>(`/admin/users/${id}/pets`, {
    params: params(query),
  });
  return data;
}

export async function updateUserRoles(id: string, roles: string[]): Promise<UserDetail> {
  const { data } = await api.put<UserDetail>(`/admin/users/${id}/roles`, { roles });
  return data;
}

export async function suspendUser(
  id: string,
  body: { days: number; reason: string },
): Promise<UserDetail> {
  const { data } = await api.post<UserDetail>(`/admin/users/${id}/suspend`, body);
  return data;
}

export async function banUser(id: string, body: { reason: string }): Promise<UserDetail> {
  const { data } = await api.post<UserDetail>(`/admin/users/${id}/ban`, body);
  return data;
}

export async function reinstateUser(id: string): Promise<UserDetail> {
  const { data } = await api.post<UserDetail>(`/admin/users/${id}/reinstate`);
  return data;
}

export async function forceVerifyPhone(id: string): Promise<void> {
  await api.post(`/admin/users/${id}/force-verify-phone`);
}

export async function revokeUserSessions(id: string): Promise<void> {
  await api.post(`/admin/users/${id}/revoke-sessions`);
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/admin/users/${id}`);
}

// ---------------------------------------------------------------------------
// Lookups (§6)
// ---------------------------------------------------------------------------

export async function getLookupTypes(): Promise<LookupType[]> {
  const { data } = await api.get<LookupType[]>("/admin/lookups/types");
  return data;
}

export async function getLookupItems(
  type: LookupType,
  query: { search?: string; page?: number; pageSize?: number } = {},
): Promise<PagedResult<LookupItem>> {
  const { data } = await api.get<PagedResult<LookupItem>>(`/admin/lookups/${type}`, {
    params: params(query),
  });
  return data;
}

export async function createLookup(
  type: LookupType,
  body: LookupWriteRequest,
): Promise<LookupItem> {
  const { data } = await api.post<LookupItem>(`/admin/lookups/${type}`, body);
  return data;
}

export async function updateLookup(
  type: LookupType,
  id: number,
  body: LookupWriteRequest,
): Promise<LookupItem> {
  const { data } = await api.put<LookupItem>(`/admin/lookups/${type}/${id}`, body);
  return data;
}

export async function deleteLookup(type: LookupType, id: number): Promise<void> {
  await api.delete(`/admin/lookups/${type}/${id}`);
}

// Bulk import from a .csv / .xlsx file. dryRun validates and previews without writing.
export async function importLookups(
  type: LookupType,
  file: File,
  dryRun: boolean,
): Promise<LookupImportResult> {
  const form = new FormData();
  form.append("file", file);
  // Override the instance's JSON content type so axios sends multipart (the browser adds the boundary).
  const { data } = await api.post<LookupImportResult>(`/admin/lookups/${type}/import`, form, {
    params: { dryRun },
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

// ---------------------------------------------------------------------------
// Content oversight (§7)
// ---------------------------------------------------------------------------

// Adoption
export async function getAdoptionListings(query: {
  status?: number;
  type?: "rehome" | "shelter_stray";
  search?: string;
  unanswered?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<AdoptionListing>> {
  const { data } = await api.get<PagedResult<AdoptionListing>>("/admin/adoption/listings", {
    params: params({ ...query, unanswered: query.unanswered || undefined }),
  });
  return data;
}

export async function closeAdoptionListing(id: number, reason: string): Promise<void> {
  await api.post(`/admin/adoption/listings/${id}/close`, { reason });
}

export async function getAdoptionRequests(query: {
  listingId?: number;
  requesterId?: string;
  status?: number;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<AdoptionRequestItem>> {
  const { data } = await api.get<PagedResult<AdoptionRequestItem>>("/admin/adoption/requests", {
    params: params(query),
  });
  return data;
}

export async function getTopAdoptionRequesters(days = 7): Promise<AdoptionRequesterStat[]> {
  const { data } = await api.get<AdoptionRequesterStat[]>(
    "/admin/adoption/requests/top-requesters",
    { params: { days } },
  );
  return data;
}

// Lost & Found
export async function getLostFoundReports(query: {
  type?: "lost" | "found";
  status?: "active" | "resolved";
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<LostFoundReport>> {
  const { data } = await api.get<PagedResult<LostFoundReport>>("/admin/lostfound/reports", {
    params: params(query),
  });
  return data;
}

export async function resolveLostFound(id: number): Promise<void> {
  await api.post(`/admin/lostfound/reports/${id}/resolve`);
}

export async function removeLostFound(id: number): Promise<void> {
  await api.post(`/admin/lostfound/reports/${id}/remove`);
}

// Communities
export async function getCommunities(query: {
  search?: string;
  isSystem?: boolean;
  isDeleted?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<CommunityListItem>> {
  const { data } = await api.get<PagedResult<CommunityListItem>>("/admin/communities", {
    params: params(query),
  });
  return data;
}

export async function getCommunity(id: number): Promise<CommunityDetail> {
  const { data } = await api.get<CommunityDetail>(`/admin/communities/${id}`);
  return data;
}

export async function updateCommunity(
  id: number,
  body: CommunityUpdateRequest,
): Promise<CommunityDetail> {
  const { data } = await api.patch<CommunityDetail>(`/admin/communities/${id}`, body);
  return data;
}

export async function deleteCommunity(id: number): Promise<void> {
  await api.delete(`/admin/communities/${id}`);
}

export async function restoreCommunity(id: number): Promise<void> {
  await api.post(`/admin/communities/${id}/restore`);
}

export async function getCommunityContent(
  id: number,
  query: { type?: string; page?: number; pageSize?: number },
): Promise<CommunityContentResult> {
  const { data } = await api.get<CommunityContentResult>(
    `/admin/communities/${id}/content`,
    { params: params(query) },
  );
  return data;
}

export async function removeCommunityContent(
  communityId: number,
  type: string,
  contentId: number,
): Promise<void> {
  await api.delete(`/admin/communities/${communityId}/content/${type}/${contentId}`);
}

export async function getUploadUrlForCommunity(
  contentType: string,
  fileName: string,
  sizeBytes: number,
  category: MediaCategory,
): Promise<UploadUrlResponse> {
  const { data } = await api.post<UploadUrlResponse>("/media/upload-url", {
    category,
    contentType,
    fileName,
    sizeBytes,
    durationSeconds: null,
  });
  return data;
}

// Posts
export async function getPosts(query: {
  communityId?: number;
  authorPetId?: number;
  visibility?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<PostListItem>> {
  const { data } = await api.get<PagedResult<PostListItem>>("/admin/posts", {
    params: params(query),
  });
  return data;
}

export async function deletePost(id: number): Promise<void> {
  await api.delete(`/admin/posts/${id}`);
}

// ---------------------------------------------------------------------------
// Communications (§8)
// ---------------------------------------------------------------------------

export async function sendBroadcast(body: BroadcastRequest): Promise<BroadcastResponse> {
  const { data } = await api.post<BroadcastResponse>("/admin/broadcast", body);
  return data;
}

export async function getAdminWaitlist(query: {
  page?: number;
  pageSize?: number;
} = {}): Promise<PagedResult<WaitlistEntry>> {
  const { data } = await api.get<PagedResult<WaitlistEntry>>("/admin/waitlist", {
    params: params(query),
  });
  return data;
}

export function adminWaitlistExportUrl(): string {
  const base = api.defaults.baseURL ?? "";
  return `${base.replace(/\/$/, "")}/admin/waitlist/export`;
}

export async function downloadWaitlistCsv(): Promise<Blob> {
  const { data } = await api.get("/admin/waitlist/export", { responseType: "blob" });
  return data as Blob;
}

// Legacy waitlist (still used by the current dashboard tile)
export async function getWaitlist(): Promise<WaitlistResponse> {
  const { data } = await api.get<WaitlistResponse>("/waitlist");
  return data;
}

// ---------------------------------------------------------------------------
// Audit (§9)
// ---------------------------------------------------------------------------

export async function getAuditLog(query: {
  actorUserId?: string;
  action?: string;
  targetType?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<AuditEntry>> {
  const { data } = await api.get<PagedResult<AuditEntry>>("/admin/audit", {
    params: params(query),
  });
  return data;
}

// ---------------------------------------------------------------------------
// Operations (§10)
// ---------------------------------------------------------------------------

export async function getJobs(): Promise<RecurringJob[]> {
  const { data } = await api.get<RecurringJob[]>("/admin/jobs");
  return data;
}

export async function triggerJob(name: string): Promise<void> {
  await api.post(`/admin/jobs/${name}/trigger`);
}

export async function getHealth(): Promise<HealthResponse> {
  const { data } = await api.get<HealthResponse>("/admin/health");
  return data;
}

// ---------------------------------------------------------------------------
// App Config (§11)
// ---------------------------------------------------------------------------

export async function getAppConfig(): Promise<AppConfig> {
  const { data } = await api.get<AppConfig>("/config");
  return data;
}

// The admin PATCH endpoint expects a flat array of { key, value } pairs
// (snake_case keys), not the nested public AppConfig shape.
interface UpdateConfigEntry {
  key: string;
  value: string;
}

const str = (v: string | number | boolean | null): string =>
  v === null ? "" : String(v);

// Flat snake_case key -> value, for the whole editable config surface.
function flattenConfig(cfg: AppConfig): Record<string, string> {
  return {
    support_email: str(cfg.supportEmail),
    support_phone: str(cfg.supportPhone),
    adoption_contact_email: str(cfg.adoptionContactEmail),
    base_url: str(cfg.baseUrl),
    min_app_version: str(cfg.minAppVersion),
    latest_app_version: str(cfg.latestAppVersion),
    terms_url: str(cfg.links.terms),
    privacy_url: str(cfg.links.privacy),
    help_url: str(cfg.links.help),
    app_store_url: str(cfg.links.appStore),
    play_store_url: str(cfg.links.playStore),
    maintenance_active: str(cfg.maintenance.active),
    maintenance_message: str(cfg.maintenance.message),
    maintenance_ends_at: str(cfg.maintenance.endsAt),
    feature_adoption: str(cfg.features.adoption),
    feature_ai_chat: str(cfg.features.aiChat),
    feature_lost_found: str(cfg.features.lostFound),
    map_default_lat: str(cfg.map.defaultLat),
    map_default_lng: str(cfg.map.defaultLng),
    map_default_radius_km: str(cfg.map.defaultRadiusKm),
  };
}

// Diff draft against the loaded config; emit only the entries that changed.
export async function updateAppConfig(
  draft: AppConfig,
  original: AppConfig,
): Promise<AppConfig> {
  const next = flattenConfig(draft);
  const prev = flattenConfig(original);
  const updates: UpdateConfigEntry[] = Object.keys(next)
    .filter((key) => next[key] !== prev[key])
    .map((key) => ({ key, value: next[key] }));

  if (updates.length > 0) {
    await api.patch("/config/admin", updates);
  }
  return getAppConfig();
}

// ---------------------------------------------------------------------------
// Analytics (§13)
// ---------------------------------------------------------------------------

export async function getFeedAnalytics(): Promise<FeedAnalytics> {
  const { data } = await api.get<FeedAnalytics>("/admin/analytics/feed");
  return data;
}

export async function getFeedEngagement(): Promise<FeedEngagement> {
  const { data } = await api.get<FeedEngagement>("/admin/analytics/feed/engagement");
  return data;
}

export async function getPetHealthAnalytics(): Promise<PetHealthAnalytics> {
  const { data } = await api.get<PetHealthAnalytics>("/admin/analytics/pet-health");
  return data;
}

export async function getServicesAnalytics(): Promise<ServicesAnalytics> {
  const { data } = await api.get<ServicesAnalytics>("/admin/analytics/services");
  return data;
}

export async function getChatAnalytics(): Promise<ChatAnalytics> {
  const { data } = await api.get<ChatAnalytics>("/admin/analytics/chat");
  return data;
}

export async function getMediaAnalytics(): Promise<MediaAnalytics> {
  const { data } = await api.get<MediaAnalytics>("/admin/analytics/media");
  return data;
}

export async function getNotificationsAnalytics(): Promise<NotificationsAnalytics> {
  const { data } = await api.get<NotificationsAnalytics>("/admin/analytics/notifications");
  return data;
}


export async function revokeToken(): Promise<void> {
  await api.post("/auth/revoke");
}

// ---------------------------------------------------------------------------
// Service Providers (§12)
// ---------------------------------------------------------------------------

export async function getServiceProviders(query: {
  search?: string;
  categoryId?: number;
  verified?: boolean;
  isVet?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<ServiceProviderListItem>> {
  const { data } = await api.get<PagedResult<ServiceProviderListItem>>(
    "/admin/service-providers",
    { params: params(query) },
  );
  return data;
}

export async function getServiceProvider(id: number): Promise<ServiceProviderDetail> {
  const { data } = await api.get<ServiceProviderDetail>(
    `/admin/service-providers/${id}`,
  );
  return data;
}

export async function createServiceProvider(
  body: ServiceProviderWrite,
): Promise<ServiceProviderDetail> {
  const { data } = await api.post<ServiceProviderDetail>(
    "/admin/service-providers",
    body,
  );
  return data;
}

export async function updateServiceProvider(
  id: number,
  body: ServiceProviderWrite,
): Promise<ServiceProviderDetail> {
  const { data } = await api.put<ServiceProviderDetail>(
    `/admin/service-providers/${id}`,
    body,
  );
  return data;
}

export async function deleteServiceProvider(id: number): Promise<void> {
  await api.delete(`/admin/service-providers/${id}`);
}

export async function inviteServiceProvider(id: number, email: string): Promise<void> {
  await api.post(`/admin/service-providers/${id}/invite`, { email });
}

export async function verifyServiceProvider(id: number, detail: ServiceProviderDetail): Promise<ServiceProviderDetail> {
  const { data } = await api.put<ServiceProviderDetail>(`/admin/service-providers/${id}`, {
    name: detail.name,
    description: detail.description,
    isVerified: true,
    isVet: detail.isVet,
    logoUrl: detail.logoUrl,
    appUserId: detail.appUserId,
    branches: detail.branches,
    categories: detail.categories,
    serviceIds: detail.serviceIds,
    speciesIds: detail.speciesIds,
    specializations: detail.specializations,
    hours: detail.hours,
  });
  return data;
}

export async function unverifyServiceProvider(id: number, detail: ServiceProviderDetail): Promise<ServiceProviderDetail> {
  const { data } = await api.put<ServiceProviderDetail>(`/admin/service-providers/${id}`, {
    name: detail.name,
    description: detail.description,
    isVerified: false,
    isVet: detail.isVet,
    logoUrl: detail.logoUrl,
    appUserId: detail.appUserId,
    branches: detail.branches,
    categories: detail.categories,
    serviceIds: detail.serviceIds,
    speciesIds: detail.speciesIds,
    specializations: detail.specializations,
    hours: detail.hours,
  });
  return data;
}

// ---------------------------------------------------------------------------
// Lookups for Service Provider forms
// ---------------------------------------------------------------------------

export async function getCategories(): Promise<Category[]> {
  const { data } = await api.get<Category[]>("/service-providers/categories");
  return data;
}

export async function getLookupsByType(
  type: "services" | "species" | "specializations",
): Promise<LookupItem[]> {
  const { data } = await api.get<{ items: LookupItem[] } | LookupItem[]>(
    `/admin/lookups/${type}`,
    { params: { pageSize: 200 } },
  );
  return Array.isArray(data) ? data : data.items;
}

// ---------------------------------------------------------------------------
// Media upload (3-step presigned flow)
// ---------------------------------------------------------------------------

export interface UploadUrlResponse {
  assetId: string;
  uploadUrl: string;
  objectKey: string;
  contentType: string;
  expiresAt: string;
}

export interface ConfirmUploadResponse {
  id: string;
  category: number;
  contentType: string;
  sizeBytes: number;
  url: string;
  createdAt: string;
}

export async function getUploadUrl(
  contentType: string,
  fileName: string,
  sizeBytes: number,
): Promise<UploadUrlResponse> {
  const { data } = await api.post<UploadUrlResponse>("/media/upload-url", {
    category: MediaCategory.ProviderLogo,
    contentType,
    fileName,
    sizeBytes,
    durationSeconds: null,
  });
  return data;
}

export async function confirmUpload(assetId: string): Promise<ConfirmUploadResponse> {
  const { data } = await api.post<ConfirmUploadResponse>(`/media/${assetId}/confirm`);
  return data;
}

// ---------------------------------------------------------------------------
// OTP Tracking (§14)
// ---------------------------------------------------------------------------

export async function getOtpSummary(): Promise<OtpSummary> {
  const { data } = await api.get<OtpSummary>("/admin/otp/summary");
  return data;
}

export async function getOtpPrefixes(): Promise<OtpPrefixMetric[]> {
  const { data } = await api.get<OtpPrefixMetric[]>("/admin/otp/prefixes");
  return data;
}

export async function getOtpAbuse(): Promise<OtpAbuseReport> {
  const { data } = await api.get<OtpAbuseReport>("/admin/otp/abuse");
  return data;
}

export async function getOtpState(): Promise<OtpState> {
  const { data } = await api.get<OtpState>("/admin/otp/state");
  return data;
}

export async function resetOtpEmergency(): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>("/admin/otp/reset-emergency");
  return data;
}

export async function getOtpProviderBalance(): Promise<OtpProviderBalance> {
  const { data } = await api.get<OtpProviderBalance>("/admin/otp/otp-provider-balance");
  return data;
}

export async function getLegalVersions(): Promise<LegalVersionEntry[]> {
  const { data } = await api.get<LegalVersionEntry[]>("/legal/admin/versions");
  return data;
}

export async function publishLegalVersion(body: {
  documentType: string;
  version: string;
  acceptanceKind: string;
  markdownBody: string;
  effectiveAt: string | null;
}): Promise<LegalVersionEntry> {
  const { data } = await api.post<LegalVersionEntry>("/legal/admin/publish", body);
  return data;
}

export async function invalidateLegalCache(documentType: string): Promise<void> {
  await api.post(`/legal/admin/invalidate-cache`, null, { params: { documentType } });
}

// ---------------------------------------------------------------------------
// Vision Profiles (§16)
// ---------------------------------------------------------------------------

export async function getVisionProfiles(): Promise<VisionProfile[]> {
  const { data } = await api.get<VisionProfile[]>("/admin/vision-profiles");
  return data;
}

export async function getVisionProfile(id: number): Promise<VisionProfile> {
  const { data } = await api.get<VisionProfile>(`/admin/vision-profiles/${id}`);
  return data;
}

export async function createVisionProfile(body: VisionProfileWrite): Promise<VisionProfile> {
  const { data } = await api.post<VisionProfile>("/admin/vision-profiles", body);
  return data;
}

export async function updateVisionProfile(id: number, body: VisionProfileWrite): Promise<VisionProfile> {
  const { data } = await api.put<VisionProfile>(`/admin/vision-profiles/${id}`, body);
  return data;
}

export async function deleteVisionProfile(id: number): Promise<void> {
  await api.delete(`/admin/vision-profiles/${id}`);
}

// ---------------------------------------------------------------------------
// AWS Operations Dashboard (§15)
// ---------------------------------------------------------------------------

export async function getAwsDashboard(includeCost = false): Promise<AwsDashboard> {
  const { data } = await api.get<AwsDashboard>("/admin/aws/dashboard", {
    params: { includeCost },
  });
  return data;
}

// ---------------------------------------------------------------------------
// Provider ratings
// ---------------------------------------------------------------------------

export async function getRatings(
  query: {
    search?: string;
    providerId?: number;
    userId?: string;
    stars?: number;
    flag?: RatingFlag | "any";
    sort?: RatingSort;
    page?: number;
    pageSize?: number;
  } = {},
): Promise<PagedResult<AdminRatingItem>> {
  const { data } = await api.get<PagedResult<AdminRatingItem>>("/admin/ratings", {
    params: params(query),
  });
  return data;
}

export async function getRatingSummary(): Promise<AdminRatingSummary> {
  const { data } = await api.get<AdminRatingSummary>("/admin/ratings/summary");
  return data;
}

export async function deleteRatings(ids: number[], reason: string): Promise<{ deleted: number }> {
  const { data } = await api.post<{ deleted: number }>("/admin/ratings/delete", { ids, reason });
  return data;
}

// ---------------------------------------------------------------------------
// Pages (§17)
// ---------------------------------------------------------------------------

export type { PageListItem, PageDetail, PageWrite };

export async function getPages(query: {
  page?: number;
  limit?: number;
} = {}): Promise<PagedResult<PageListItem>> {
  const { data } = await api.get<PagedResult<PageListItem>>("/admin/pages", {
    params: params(query),
  });
  return data;
}

export async function createPage(body: PageWrite): Promise<PageDetail> {
  const { data } = await api.post<PageDetail>("/admin/pages", body);
  return data;
}

export async function verifyPage(id: number, verified: boolean): Promise<PageDetail> {
  const { data } = await api.put<PageDetail>(`/admin/pages/${id}/verify`, null, {
    params: { verified },
  });
  return data;
}

export async function deletePage(id: number): Promise<void> {
  await api.delete(`/admin/pages/${id}`);
}

// ---------------------------------------------------------------------------
// Pet Sitters moderation (api/admin/sitters)
// ---------------------------------------------------------------------------

export async function getSitters(query: {
  status?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<SitterPage> {
  const { data } = await api.get<SitterPage>("/admin/sitters", {
    params: params(query),
  });
  return data;
}

export async function getSitter(id: number): Promise<AdminSitterDetail> {
  const { data } = await api.get<AdminSitterDetail>(`/admin/sitters/${id}`);
  return data;
}

export async function approveSitter(id: number): Promise<void> {
  await api.post(`/admin/sitters/${id}/approve`);
}

export async function rejectSitter(id: number, reason: string): Promise<void> {
  await api.post(`/admin/sitters/${id}/reject`, { reason });
}

export async function suspendSitter(id: number, reason: string): Promise<void> {
  await api.post(`/admin/sitters/${id}/suspend`, { reason });
}

export async function reinstateSitter(id: number): Promise<void> {
  await api.post(`/admin/sitters/${id}/reinstate`);
}

// ---------------------------------------------------------------------------
// Pets directory (api/admin/pets)
// ---------------------------------------------------------------------------

export async function getAdminPets(query: {
  search?: string;
  speciesId?: number;
  breedId?: number;
  ownerId?: string;
  isVerified?: boolean;
  page?: number;
  pageSize?: number;
} = {}): Promise<PagedResult<AdminPetListItem>> {
  const { data } = await api.get<PagedResult<AdminPetListItem>>("/admin/pets", {
    params: params(query),
  });
  return data;
}

export async function getAdminPet(id: number): Promise<AdminPetDetail> {
  const { data } = await api.get<AdminPetDetail>(`/admin/pets/${id}`);
  return data;
}

export async function updateAdminPet(id: number, body: AdminPetUpdateRequest): Promise<AdminPetDetail> {
  const { data } = await api.put<AdminPetDetail>(`/admin/pets/${id}`, body);
  return data;
}

export async function verifyAdminPet(id: number): Promise<AdminPetDetail> {
  const { data } = await api.post<AdminPetDetail>(`/admin/pets/${id}/verify`);
  return data;
}

export async function unverifyAdminPet(id: number): Promise<AdminPetDetail> {
  const { data } = await api.post<AdminPetDetail>(`/admin/pets/${id}/unverify`);
  return data;
}

export async function deleteAdminPet(id: number): Promise<void> {
  await api.delete(`/admin/pets/${id}`);
}
