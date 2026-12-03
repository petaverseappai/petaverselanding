export const ROUTES = {
  LANDING: "/",
  INVITE: "/invite",
  SHARE: "/p/:id",
  RESET_PASSWORD: "/reset-password",
  PRIVACY: "/privacy",
  TERMS: "/terms",
  COMMUNITY_GUIDELINES: "/community-guidelines",
  DELETE_ACCOUNT: "/delete-account",

  LOGIN: "/login",

  ADMIN: "/admin",
  // Old login URLs — kept only so existing links redirect to LOGIN.
  ADMIN_LOGIN: "/admin/login",

  PORTAL: "/portal",
  PORTAL_LOGIN: "/portal/login",
  PORTAL_NO_PAGE: "/portal/no-page",
  PORTAL_DASHBOARD: "/portal/dashboard",
  PORTAL_SETTINGS: "/portal/settings",
  PORTAL_POSTS: "/portal/posts",
  PORTAL_POSTS_NEW: "/portal/posts/new",
  PORTAL_POSTS_NEW_WITH_LISTING: "/portal/posts/new-with-listing",
  PORTAL_LISTINGS: "/portal/listings",
  PORTAL_LISTINGS_NEW: "/portal/listings/new",
  PORTAL_LISTING_DETAIL: "/portal/listings/:listingId",
  PORTAL_BRANCHES: "/portal/branches",

  // Dashboard is the index (ADMIN)
  ADMIN_MODERATION: "/admin/moderation",
  ADMIN_MODERATION_DETAIL: "/admin/moderation/:id",
  ADMIN_USERS: "/admin/users",
  ADMIN_USER_DETAIL: "/admin/users/:id",
  ADMIN_LOOKUPS: "/admin/lookups",
  ADMIN_ADOPTION: "/admin/adoption",
  ADMIN_LOSTFOUND: "/admin/lostfound",
  ADMIN_COMMUNITIES: "/admin/communities",
  ADMIN_COMMUNITY_DETAIL: "/admin/communities/:id",
  ADMIN_POSTS: "/admin/posts",
  ADMIN_BROADCAST: "/admin/broadcast",
  ADMIN_WAITLIST: "/admin/waitlist",
  ADMIN_AUDIT: "/admin/audit",
  ADMIN_OPERATIONS: "/admin/operations",
  ADMIN_CONFIG: "/admin/config",
  ADMIN_ANALYTICS: "/admin/analytics",
  ADMIN_SECURITY: "/admin/security",
  ADMIN_LEGAL: "/admin/legal",
  ADMIN_SERVICE_PROVIDERS: "/admin/service-providers",
  ADMIN_SERVICE_PROVIDER_DETAIL: "/admin/service-providers/:id",
  ADMIN_RATINGS: "/admin/ratings",
  ADMIN_OTP: "/admin/otp",
  ADMIN_AWS: "/admin/aws",
  ADMIN_VISION_PROFILES: "/admin/vision-profiles",
  ADMIN_VISION_PROFILE_DETAIL: "/admin/vision-profiles/:id",
  ADMIN_SITTERS: "/admin/sitters",
  ADMIN_SITTER_DETAIL: "/admin/sitters/:id",
  ADMIN_PETS: "/admin/pets",
  ADMIN_PET_DETAIL: "/admin/pets/:id",
} as const;

// Helpers for building parameterized paths
export const adminPaths = {
  moderationDetail: (id: number | string) => `/admin/moderation/${id}`,
  userDetail: (id: string) => `/admin/users/${id}`,
  communityDetail: (id: number | string) => `/admin/communities/${id}`,
  serviceProviderDetail: (id: number | string) => `/admin/service-providers/${id}`,
  visionProfileDetail: (id: number | string) => `/admin/vision-profiles/${id}`,
  sitterDetail: (id: number | string) => `/admin/sitters/${id}`,
  petDetail: (id: number | string) => `/admin/pets/${id}`,
};

export const portalPaths = {
  listingDetail: (listingId: number | string) => `/portal/listings/${listingId}`,
};

export const sharePaths = {
  post: (id: string | number) => `/p/${id}`,
};
