// ---------------------------------------------------------------------------
// Shared
// ---------------------------------------------------------------------------

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface PageQuery {
  page?: number;
  pageSize?: number;
}

// ---------------------------------------------------------------------------
// Waitlist (legacy + admin)
// ---------------------------------------------------------------------------

export interface WaitlistEntry {
  id: number;
  email: string;
  joinedAt: string;
}

// Legacy GET /waitlist shape
export interface WaitlistResponse {
  total: number;
  entries: WaitlistEntry[];
}

// ---------------------------------------------------------------------------
// Dashboard (§3)
// ---------------------------------------------------------------------------

export interface DashboardSummary {
  users: {
    total: number;
    new24h: number;
    new7d: number;
    new30d: number;
    pendingPhoneVerification: number;
    byRole: Record<string, number>;
  };
  pets: { total: number; new7d: number };
  adoption: { activeListings: number; openRequests: number; completed30d: number };
  lostFound: { activeReports: number; resolved30d: number };
  community: {
    communities: number;
    posts7d: number;
    comments7d: number;
    upcomingEvents: number;
  };
  moderation: { openReports: number; underReview: number };
}

export type TimeseriesMetric = "users" | "pets" | "posts" | "reports" | "adoptions";
export type TimeseriesRange = "7d" | "30d" | "90d";
export type TimeseriesBucket = "day" | "week";

export interface TimeseriesPoint {
  date: string;
  value: number;
}

export interface TimeseriesResponse {
  metric: TimeseriesMetric;
  range: TimeseriesRange;
  points: TimeseriesPoint[];
}

// ---------------------------------------------------------------------------
// Moderation (§4)
// ---------------------------------------------------------------------------

export const REPORT_STATUS = {
  0: "Open",
  1: "UnderReview",
  2: "ActionTaken",
  3: "Dismissed",
} as const;

export const REPORT_REASON = {
  0: "Inappropriate",
  1: "Spam",
  2: "Harassment",
  3: "Misinformation",
  4: "Violence",
  5: "Other",
} as const;

export type ReportTargetType = "post" | "comment" | "pet";

export interface ReportReporter {
  petId: number;
  petName: string;
  ownerUserId: string;
  ownerName: string;
}

export interface ReportListItem {
  id: number;
  targetType: ReportTargetType;
  targetId: number;
  reason: number;
  reasonName: string;
  details: string | null;
  status: number;
  statusName: string;
  reporter: ReportReporter;
  reportCountForTarget: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReportTargetPost {
  kind: "post";
  id: number;
  petId: number;
  authorPetName: string;
  text: string;
  visibility: string;
  media: string[];
  createdAt: string;
  isDeleted: boolean;
}

export interface ReportTargetComment {
  kind: "comment";
  id: number;
  postId: number;
  petId: number;
  authorPetName: string;
  text: string;
  createdAt: string;
  isDeleted: boolean;
}

export interface ReportTargetPet {
  kind: "pet";
  id: number;
  name: string;
  ownerUserId: string;
  avatarUrl: string | null;
}

export type ReportTarget =
  | ReportTargetPost
  | ReportTargetComment
  | ReportTargetPet;

export interface RelatedReport {
  id: number;
  reason: number;
  reasonName: string;
  createdAt: string;
}

export interface ReportDetail extends ReportListItem {
  target: ReportTarget | null;
  relatedReports: RelatedReport[];
}

export type ReportDecision = "action_taken" | "dismissed";
export type ContentAction = "remove" | "none";
export type UserActionKind = "none" | "warn" | "suspend" | "ban";

export interface ResolveReportRequest {
  decision: ReportDecision;
  contentAction?: ContentAction;
  userAction?: UserActionKind;
  suspendDays?: number;
  note?: string;
}

export interface ModerationStats {
  open: number;
  underReview: number;
  actionedLast7d: number;
  dismissedLast7d: number;
  topReasons: { reason: number; reasonName: string; count: number }[];
}

// ---------------------------------------------------------------------------
// Users (§5)
// ---------------------------------------------------------------------------

export type UserStatus = "Active" | "Suspended" | "Banned";
export type UserRole = "User" | "Vet" | "ServiceProvider" | "Admin";

export interface UserListItem {
  id: string;
  userCode: string;
  firstName: string;
  lastName: string;
  email: string;
  emailConfirmed: boolean;
  mobileNumber: string;
  phoneConfirmed: boolean;
  roles: string[];
  status: UserStatus;
  petCount: number;
  locationName: string | null;
  createdAt: string;
}

export interface UserDetail {
  id: string;
  userCode: string;
  firstName: string;
  lastName: string;
  email: string;
  emailConfirmed: boolean;
  pendingEmail: string | null;
  mobileNumber: string;
  phoneConfirmed: boolean;
  dateOfBirth: string | null;
  locationName: string | null;
  latitude: number | null;
  longitude: number | null;
  avatarUrl: string | null;
  roles: string[];
  status: UserStatus;
  suspendedUntil: string | null;
  counts: {
    pets: number;
    posts: number;
    communities: number;
    reportsFiled: number;
    reportsAgainst: number;
    adoptionListings: number;
    lostFoundReports: number;
  };
  createdAt: string;
}

export interface UserPet {
  id: number;
  name: string;
  species: string | null;
  breed: string | null;
  avatarUrl: string | null;
  isPrimaryOwner: boolean;
}

// ---------------------------------------------------------------------------
// Lookups (§6)
// ---------------------------------------------------------------------------

export type LookupType =
  | "species"
  | "breeds"
  | "vaccines"
  | "medications"
  | "petsizes"
  | "coatcolors"
  | "serviceprovidertypes"
  | "specializations"
  | "statuses";

export interface LookupItem {
  id: number;
  name: string;
  extra: Record<string, unknown> | null;
}

export interface LookupWriteRequest {
  name: string;
  extra?: Record<string, unknown> | null;
}

export interface LookupImportRowIssue {
  row: number; // 1-based spreadsheet row (header is row 1)
  name: string | null;
  message: string;
}

// All-or-nothing: when errors is non-empty nothing was written. In a dry run, created is what
// would be created.
export interface LookupImportResult {
  dryRun: boolean;
  totalRows: number;
  created: number;
  skipped: number;
  columns: string[];
  errors: LookupImportRowIssue[];
  skippedRows: LookupImportRowIssue[];
}

// Columns accepted by POST /admin/lookups/{type}/import (mirrors the API). "name" is always required.
export const LOOKUP_IMPORT_COLUMNS: Partial<Record<LookupType, { columns: string[]; example: string[] }>> = {
  species: { columns: ["name", "supportsActivityTracking"], example: ["Dog", "true"] },
  breeds: { columns: ["name", "speciesName", "origin"], example: ["Beagle", "Dog", "England"] },
  vaccines: { columns: ["name", "syndicateCode"], example: ["Rabies", "RAB-01"] },
  medications: { columns: ["name"], example: ["Amoxicillin"] },
  serviceprovidertypes: { columns: ["name", "slug", "sortOrder"], example: ["Vet Clinic", "veterinary", "1"] },
  specializations: { columns: ["name"], example: ["Dermatology"] },
};

// enum-seeded types: rename only, no create/delete
export const ENUM_SEEDED_LOOKUPS: LookupType[] = [
  "petsizes",
  "coatcolors",
  "statuses",
];

// ---------------------------------------------------------------------------
// Content oversight (§7)
// ---------------------------------------------------------------------------

export interface AdoptionListing {
  id: number;
  type: "rehome" | "shelter_stray";
  petName: string;
  petId: number;
  listerUserId: string;
  listerName: string;
  statusId: number;
  statusName: string;
  locationLabel: string | null;
  createdAt: string;
  requestCount: number;
  pendingRequestCount: number;
  oldestPendingRequestAt: string | null;
}

// Request statuses are StatusCode ids 10-15 (adopter-side lifecycle).
export const ADOPTION_REQUEST_STATUSES = [
  { id: 10, label: "Pending" },
  { id: 11, label: "Approved" },
  { id: 12, label: "Rejected" },
  { id: 13, label: "Cancelled" },
  { id: 14, label: "Completed" },
  { id: 15, label: "Expired" },
] as const;

export interface AdoptionRequestItem {
  id: number;
  listingId: number | null;
  petName: string | null;
  listingStatusId: number | null;
  listingStatusName: string | null;
  listerUserId: string | null;
  listerName: string | null;
  requesterUserId: string;
  requesterCode: string;
  requesterName: string | null;
  requesterStatus: UserStatus;
  requesterCreatedAt: string;
  requesterOpenRequests: number; // pending + approved across all listings
  statusId: number | null;
  statusName: string | null;
  requestedAt: string;
  listerConfirmedAt: string | null;
  adopterConfirmedAt: string | null;
}

export interface AdoptionRequesterStat {
  userId: string;
  userCode: string;
  name: string | null;
  status: UserStatus;
  createdAt: string;
  requests: number;
  distinctListings: number;
}

export interface LostFoundReport {
  id: number;
  type: "lost" | "found";
  petName: string;
  reporterUserId: string;
  reporterName: string;
  statusId: number;
  statusName: string;
  reward: number | null;
  lastSeenAddress: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface CommunityListItem {
  id: number;
  name: string;
  handle: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
  category: string;
  isSystem: boolean;
  speciesId: number | null;
  speciesName: string | null;
  leadPetId: number | null;
  leadPetName: string | null;
  memberCount: number;
  postCount: number;
  isDeleted: boolean;
  createdAt: string;
}

export interface CommunityDetail extends CommunityListItem {
  description: string | null;
  leadPetOwnerName: string | null;
}

export interface CommunityUpdateRequest {
  name?: string;
  handle?: string;
  description?: string;
  category?: number;
  leadPetId?: number;
  avatarAssetId?: string;
  bannerAssetId?: string;
  isDeleted?: boolean;
}

export interface CommunityContentItem {
  type: "post" | "event" | "poll";
  id: number;
  title: string | null;
  body: string | null;
  authorPetName: string;
  isDeleted: boolean;
  createdAt: string;
}

export interface CommunityContentResult {
  items: CommunityContentItem[];
  totalCount: number;
  hasMore: boolean;
  nextPage: number | null;
}

export const COMMUNITY_CATEGORIES: { value: string; label: string }[] = [
  { value: "1", label: "Species" },
  { value: "2", label: "Interest" },
  { value: "3", label: "BreedClub" },
  { value: "4", label: "ShelterAndRescues" },
  { value: "5", label: "Breeding" },
  { value: "6", label: "SpecialNeeds" },
  { value: "7", label: "Activity" },
  { value: "8", label: "Health" },
  { value: "9", label: "Other" },
];

export interface PostListItem {
  id: number;
  authorPetId: number;
  authorPetName: string;
  communityId: number | null;
  caption: string | null;
  visibility: string;
  likeCount: number;
  commentCount: number;
  isDeleted: boolean;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Communications (§8)
// ---------------------------------------------------------------------------

export type BroadcastChannel = "push" | "email" | "both";

export interface BroadcastRequest {
  channel: BroadcastChannel;
  title: string;
  body: string;
  segment: { roles: string[] | null; region: string | null };
}

export interface BroadcastResponse {
  queuedRecipients: number;
}

// ---------------------------------------------------------------------------
// Audit (§9)
// ---------------------------------------------------------------------------

export interface AuditEntry {
  id: number;
  actor: { userId: string; name: string };
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export const AUDIT_ACTIONS = [
  "user.roles",
  "user.suspend",
  "user.ban",
  "user.reinstate",
  "user.warn",
  "user.force_verify_phone",
  "user.revoke_sessions",
  "moderation.claim",
  "moderation.resolve",
  "lookup.create",
  "lookup.update",
  "lookup.delete",
  "lookup.import",
  "rating.delete",
  "adoption.close",
  "lostfound.resolve",
  "lostfound.remove",
  "community.archive",
  "community.reassign_owner",
  "post.delete",
  "broadcast.send",
] as const;

// ---------------------------------------------------------------------------
// Operations (§10)
// ---------------------------------------------------------------------------

export interface RecurringJob {
  name: string;
  id: string;
  cron: string;
  lastExecution: string | null;
  lastResult: string | null;
  nextExecution: string | null;
}

export const TRIGGERABLE_JOBS = [
  "appointment-reminders",
  "medication-overdue",
  "vaccination-due",
] as const;

export interface HealthResponse {
  status: "Healthy" | "Unhealthy";
  checks: Record<string, "up" | "down">;
}


// ---------------------------------------------------------------------------
// App Config (§11)
// ---------------------------------------------------------------------------

export interface AppConfig {
  supportEmail: string;
  supportPhone: string;
  adoptionContactEmail: string;
  baseUrl: string;
  minAppVersion: string;
  latestAppVersion: string;
  links: {
    terms: string;
    privacy: string;
    help: string;
    appStore: string;
    playStore: string;
  };
  maintenance: {
    active: boolean;
    message: string;
    endsAt: string | null;
  };
  features: {
    adoption: boolean;
    aiChat: boolean;
    lostFound: boolean;
  };
  map: {
    defaultLat: number;
    defaultLng: number;
    defaultRadiusKm: number;
  };
}

// ---------------------------------------------------------------------------
// Analytics (§13)
// ---------------------------------------------------------------------------

export interface FeedAnalytics {
  totalPosts: number;
  postsToday: number;
  posts7d: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  totalSaves: number;
  totalFollows: number;
  totalBlocks: number;
  visibilityBreakdown: { public: number; followers: number; private: number };
  topHashtags: { tag: string; postCount: number }[];
  topPetsByFollowers: { petId: number; petName: string; ownerName: string; value: number }[];
  topPetsByPosts: { petId: number; petName: string; ownerName: string; value: number }[];
}

export interface FeedEngagement {
  avgLikesPerPost: number;
  avgCommentsPerPost: number;
  avgSharesPerPost: number;
  postsWith0Engagement: number;
  postsWith1to10Likes: number;
  postsWith10PlusLikes: number;
}

export interface PetHealthAnalytics {
  totalPets: number;
  petsWithVaccinations: number;
  petsWithOverdueVaccinations: number;
  petsWithActiveMedications: number;
  petsWithOverdueMedications: number;
  petsWithHealthConditions: number;
  petsWithWeightHistory: number;
  petsWithActivityRecords: number;
  sterilization: { sterilized: number; notSterilized: number; unknown: number };
  topVaccines: { vaccineId: number; vaccineName: string; count: number }[];
  topMedications: { medicationId: number; medicationName: string; count: number }[];
  healthBySpecies: { speciesId: number; speciesName: string; petCount: number; conditionCount: number }[];
}

export interface ServicesAnalytics {
  totalProviders: number;
  verifiedProviders: number;
  vetProviders: number;
  providersWithNoAppointments: number;
  appointments: {
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
    appointmentsThisWeek: number;
    appointmentsThisMonth: number;
  };
  averageRating: number;
  totalRatings: number;
  topRatedProviders: {
    providerId: number;
    name: string;
    isVet: boolean;
    avgRating: number;
    ratingCount: number;
    appointmentCount: number;
  }[];
  byProviderType: { typeId: number; typeName: string; count: number }[];
}

export interface ChatAnalytics {
  totalSessions: number;
  activeSessions: number;
  archivedSessions: number;
  sessionsThisWeek: number;
  sessionsThisMonth: number;
  totalMessages: number;
  userMessages: number;
  assistantMessages: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  petSpecificSessions: number;
  generalSessions: number;
  uniqueUsersThisWeek: number;
  avgMessagesPerSession: number;
  byModel: { modelId: string; messageCount: number; inputTokens: number; outputTokens: number }[];
}

export interface MediaAnalytics {
  totalAssets: number;
  confirmedAssets: number;
  unconfirmedAssets: number;
  orphanedAssets: number;
  totalSizeBytes: number;
  confirmedSizeBytes: number;
  byCategory: { category: string; count: number; sizeBytes: number }[];
  assetsUploadedToday: number;
  assetsUploadedThisWeek: number;
}

export interface NotificationsAnalytics {
  totalDeviceTokens: number;
  ioSTokens: number;
  androidTokens: number;
  usersWithNoDevices: number;
  staleTokens: number;
  totalUnreadNotifications: number;
  optOutRates: {
    medicationOptOut: number;
    vaccinationOptOut: number;
    appointmentOptOut: number;
    communityInteractionsOptOut: number;
    newFollowerOptOut: number;
    mentionsOptOut: number;
    adoptionOptOut: number;
    coOwnershipOptOut: number;
    lostPetNearbyOptOut: number;
    totalUsersWithPreferences: number;
  };
  unreadByType: { type: string; count: number }[];
}

// ---------------------------------------------------------------------------
// OTP Tracking (§14)
// ---------------------------------------------------------------------------

export interface OtpSummary {
  requestsToday: number;
  smsSentToday: number;
  verificationsSucceededToday: number;
  verificationsFailedToday: number;
  verificationRateToday: number | null;
  captchaChallengesTotal: number;
  captchaAcknowledgedTotal: number;
  rateLimitedTotal: number;
  blockedEmergencyTotal: number;
  globalState: "Normal" | "Warning" | "Throttle" | "Emergency";
  requestsLastHour: number;
  smsLastHour: number;
  verificationRateLastHour: number | null;
  requestsLast10Minutes: number;
}

export interface OtpPrefixMetric {
  prefix: string;
  otpRequests: number;
  smsSent: number;
  verified: number;
  verificationRate: number | null;
}

export interface OtpAbuseMetric {
  key: string;
  count: number;
}

export interface OtpAbuseReport {
  topIpHashes: OtpAbuseMetric[];
  topDeviceHashes: OtpAbuseMetric[];
  topPhonePrefixes: OtpAbuseMetric[];
  captchaRate: number;
  rateLimitRate: number;
}

export interface OtpState {
  state: "Normal" | "Warning" | "Throttle" | "Emergency";
}

export interface OtpProviderBalance {
  balance: number;
}

// ---------------------------------------------------------------------------
// Service Providers (§12)
// ---------------------------------------------------------------------------

export interface Category {
  id: number;
  slug: string;
  name: string;
  sortOrder: number;
}

export interface ServiceProviderListItem {
  id: number;
  name: string;
  isVerified: boolean;
  isVet: boolean;
  primaryCategoryId: number;
  branchCount: number;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface ServiceProviderBranch {
  id?: number;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  whatsApp?: string | null;
  emergency?: string | null;
  website?: string | null;
  instagram?: string | null;
  email?: string | null;
  storefrontImageUrl?: string | null;
}

export interface ServiceProviderCategory {
  categoryId: number;
  isPrimary: boolean;
}

export interface ServiceProviderSpecialization {
  specializationId: number;
  otherName?: string | null;
}

export interface ServiceProviderHour {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  interval: number;
}

export interface ServiceProviderWrite {
  name: string;
  description: string;
  isVerified: boolean;
  isVet: boolean;
  logoUrl: string;
  appUserId?: string | null;
  branches: ServiceProviderBranch[];
  categories: ServiceProviderCategory[];
  serviceIds: number[];
  speciesIds: number[];
  specializations: ServiceProviderSpecialization[];
  hours: ServiceProviderHour[];
}

export interface ServiceProviderDetail extends ServiceProviderWrite {
  id: number;
  createdAt: string;
  rating: number;
  reviewCount: number;
  appUserId: string | null;
  pageId: number | null;
  pageHandle: string | null;
  lastLoginAt: string | null;
}

export interface LegalVersionEntry {
  id: number;
  documentType: string;
  version: string;
  acceptanceKind: string;
  contentHash: string;
  url: string;
  isPublished: boolean;
  publishedAt: string | null;
  effectiveAt: string | null;
  createdAt: string;
  isCurrent: boolean;
}

// ---------------------------------------------------------------------------
// Vision Profiles (§16)
// ---------------------------------------------------------------------------

export interface VisionProfile {
  id: number;
  speciesId: number;
  speciesName: string;
  version: number;
  colorMatrix: number[][];
  brightness: number;
  contrast: number;
  saturation: number;
  description: string;
  funFact: string;
  isActive: boolean;
}

export interface VisionProfileWrite {
  speciesId: number;
  colorMatrix: number[][];
  brightness: number;
  contrast: number;
  saturation: number;
  description: string;
  funFact: string;
  isActive: boolean;
}

// ---------------------------------------------------------------------------
// Pages (§17)
// ---------------------------------------------------------------------------

export interface PageListItem {
  id: number;
  handle: string;
  name: string;
  isVerified: boolean;
  ownerServiceProviderId: number | null;
  createdAt: string;
}

export interface PageDetail extends PageListItem {
  description: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
}

export interface PageWrite {
  handle: string;
  name: string;
  description?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  ownerServiceProviderId?: number | null;
}

// ---------------------------------------------------------------------------
// AWS Operations Dashboard (§15)
// ---------------------------------------------------------------------------

export interface AwsDashboard {
  cost: AwsCostSection | null;
  credits: AwsCreditsSection | null;
  ec2: AwsEc2Section | null;
  api: AwsApiSection | null;
  database: AwsDatabaseSection | null;
  security: AwsSecuritySection | null;
  storage: AwsStorageSection | null;
  notes: string[];
  cache: AwsDashboardCache | null;
}

export interface AwsDashboardCache {
  remainingSeconds: number; // countdown to refresh
  cachedAt: string; // ISO-8601 UTC
  expiresAt: string; // ISO-8601 UTC
}

export interface AwsCostSection {
  monthToDateSpend: number;
  forecast: number | null;
  currency: string;
  budget: AwsBudgetSummary | null;
}

export interface AwsBudgetSummary {
  name: string;
  limit: number;
  spent: number;
  percentUsed: number;
  status: "Ok" | "Warning" | "Over" | string;
}

export interface AwsCreditsSection {
  remaining: number;
  estimated: number | null;
  currency: string;
  expires: string | null;
}

export interface AwsEc2Section {
  status: "Running" | "Stopped" | "None" | string;
  runningCount: number;
  totalCount: number;
  cpuPercent: number | null;
  memoryPercent: number | null;
  diskPercent: number | null;
  uptime: string | null;
  memoryNote: string | null;
}

export interface AwsApiSection {
  status: string; // "Healthy" | "Degraded" | "Unhealthy" | "unknown"
}

export interface AwsDatabaseSection {
  connected: boolean;
  responseTimeMs: number | null;
}

export interface AwsSecuritySection {
  status: "No issues" | "Review" | string;
  openPorts: string[];
  sshRestricted: boolean;
  certificatesExpiringSoon: number;
}

export interface AwsStorageSection {
  status: string;
  objectCount: number;
  totalBytes: number;
  totalSizeDisplay: string;
  classAOps: number | null;
  classBOps: number | null;
  classAPercentOfFree: number | null;
  classBPercentOfFree: number | null;
  opsNote: string | null;
}

// ---------------------------------------------------------------------------
// Provider ratings oversight (stars-only, one per user per provider)
// ---------------------------------------------------------------------------

export type RatingFlag = "new_account" | "restricted_user";

export interface AdminRatingItem {
  id: number;
  providerId: number | null;
  providerName: string | null;
  userId: string;
  userCode: string;
  userName: string;
  userStatus: UserStatus;
  userCreatedAt: string;
  stars: number;
  ratedAt: string; // re-rating overwrites, so this is the latest rating time
  flags: RatingFlag[];
}

export type RatingSort = "newest" | "oldest" | "stars_asc" | "stars_desc";

export interface AdminRatingProviderStat {
  providerId: number;
  name: string;
  average: number;
  count: number;
  last7Days: number;
  last7DaysAverage: number | null;
}

export interface AdminRatingSummary {
  total: number;
  average: number;
  distribution: number[]; // index 0 = 1 star
  last7Days: number;
  flagged: number;
  spiking: AdminRatingProviderStat[];
  lowestRated: AdminRatingProviderStat[];
}

// ---------------------------------------------------------------------------
// Pets directory (api/admin/pets)
// ---------------------------------------------------------------------------

export interface AdminPetOwner {
  userId: string;
  displayName: string;
  isPrimary: boolean;
}

export interface AdminPetMixBreed {
  id: number;
  name: string;
}

export interface AdminPetListItem {
  id: number;
  name: string;
  species: string;
  breed: string;
  avatarUrl: string | null;
  gender: string;
  dateOfBirth: string | null;
  isVerified: boolean;
  ownerCount: number;
  postCount: number;
  followerCount: number;
  createdAt: string;
}

export interface AdminPetDetail {
  id: number;
  name: string;
  speciesId: number;
  species: string;
  breedId: number;
  breed: string;
  mixBreeds: AdminPetMixBreed[];
  gender: string;
  dateOfBirth: string | null;
  sizeName: string | null;
  sizeDisplayName: string | null;
  coatColorName: string | null;
  coatColorDisplayName: string | null;
  microchipNumber: string | null;
  microchipLocation: string | null;
  sterilizationStatus: string | null;
  sterilizationDate: string | null;
  avatarUrl: string | null;
  isVerified: boolean;
  postCount: number;
  followerCount: number;
  owners: AdminPetOwner[];
  createdAt: string;
}

export interface AdminPetUpdateRequest {
  name: string;
  speciesId: number;
  breedId: number;
  mixBreedIds: number[];
  dateOfBirth: string | null;
  gender: string;
  sizeId: number | null;
  coatColorId: number | null;
  microchipNumber: string | null;
  microchipLocation: string | null;
  sterilizationStatus: string | null;
  sterilizationDate: string | null;
}

// ---------------------------------------------------------------------------
// Pet Sitters moderation (api/admin/sitters)
// ---------------------------------------------------------------------------

export type SitterStatus = "pending" | "active" | "paused" | "suspended" | "rejected" | "withdrawn";

export interface SitterUser {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
}

export interface SitterAvailabilitySlot {
  dayOfWeek: number;
  morning: boolean;
  afternoon: boolean;
  evening: boolean;
}

export interface SitterPricing {
  minPrice: number;
  maxPrice: number;
  currency: string;
}

export interface SitterListItem {
  id: number;
  user: SitterUser;
  bio: string | null;
  city: string | null;
  status: SitterStatus;
  rating: number | null;
  reviewCount: number;
  distanceKm: number | null;
  adminNote: string | null;
  isAvailableNow: boolean;
  services: number[];
  acceptedSpeciesIds: number[];
  acceptedSizeIds: number[];
  pricing: SitterPricing | null;
  availability: SitterAvailabilitySlot[];
  maxPets: number | null;
  memberSinceYear: number | null;
  photoUrls: string[];
  createdAt: string;
}

export interface SitterPage {
  items: SitterListItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface SitterReport {
  id: number;
  reporterName: string;
  reason: string;
  note: string | null;
  createdAt: string;
}

export interface AdminSitterDetail {
  profile: SitterListItem;
  reports: SitterReport[];
  accountAgeDays: number;
  phoneVerified: boolean;
  petCount: number;
  hasActiveSuspension: boolean;
}
