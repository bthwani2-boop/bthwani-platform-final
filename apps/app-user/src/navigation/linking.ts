/**
 * Deep Linking Configuration
 * إعداد الروابط العميقة للتطبيق
 */

import { LinkingOptions } from '@react-navigation/native';

/**
 * Linking configuration for React Navigation
 */
export const linking: LinkingOptions<ReactNavigation.RootParamList> = {
  prefixes: [
    'bthwani://',
    'https://bthwani.com',
    'https://app.bthwani.com',
  ],
  config: {
    screens: {
      // Auth Screens
      Auth: {
        screens: {
          Login: 'login',
          Register: 'register',
          VerifyOTP: 'verify/:phone',
        },
      },
      // Main Screens
      Main: {
        screens: {
          Home: '',
          Orders: 'orders',
          Wallet: {
            screens: {
              WltHome: 'wallet',
              WltTransactions: 'wallet/transactions',
              WltTransactionDetails: 'wallet/transactions/:id',
            },
          },
          Notifications: 'notifications',
          Profile: {
            screens: {
              ProfileHome: 'profile',
              ProfileEdit: 'profile/edit',
              Addresses: 'profile/addresses',
              Settings: 'profile/settings',
            },
          },
        },
      },
      // DSH - التسوق والتوصيل
      Dsh: {
        screens: {
          DshHome: 'dsh',
          DshOrders: 'dsh/orders',
          DshOrderDetails: 'dsh/orders/:orderId',
          DshTracking: 'dsh/tracking/:orderId',
          DshStoresList: 'dsh/stores',
          DshStoreDetails: 'dsh/stores/:storeId',
          DshProducts: 'dsh/stores/:storeId/products',
          DshCart: 'dsh/cart',
          DshCheckout: 'dsh/checkout',
          DshQuickOrder: 'dsh/quick-order',
        },
      },
      // KNZ - السوق
      Knz: {
        screens: {
          KnzHome: 'knz',
          KnzSearch: 'knz/search',
          KnzListings: 'knz/listings',
          KnzListingDetails: 'knz/listings/:listingId',
          KnzListingCreate: 'knz/listings/new',
          KnzListingEdit: 'knz/listings/:listingId/edit',
          KnzMyListings: 'knz/my-listings',
          KnzMessages: 'knz/messages',
          KnzChat: 'knz/messages/:threadId',
        },
      },
      // AMN - تاكسي
      Amn: {
        screens: {
          AmnHome: 'amn',
          AmnRideRequest: 'amn/request',
          AmnTripTracking: 'amn/trip/:tripId',
          AmnTripsHistory: 'amn/trips',
        },
      },
      // KWD - وظائف
      Kwd: {
        screens: {
          KwdHome: 'kwd',
          KwdJobs: 'kwd/jobs',
          KwdJobDetails: 'kwd/jobs/:jobId',
          KwdApply: 'kwd/jobs/:jobId/apply',
          KwdMyApplications: 'kwd/applications',
          KwdProfile: 'kwd/profile',
        },
      },
      // ARB - حجز/وساطة
      Arb: {
        screens: {
          ArbHome: 'arb',
          ArbOffers: 'arb/offers',
          ArbBookings: 'arb/bookings',
          ArbBookingDetails: 'arb/bookings/:bookingId',
          ArbContractCreate: 'arb/contracts/new',
        },
      },
      // ESF - تبرع بالدم
      Esf: {
        screens: {
          EsfHome: 'esf',
          EsfRequests: 'esf/requests',
          EsfRequestDetails: 'esf/requests/:requestId',
          EsfRequestCreate: 'esf/requests/new',
        },
      },
      // MRF - مفقودات
      Mrf: {
        screens: {
          MrfHome: 'mrf',
          MrfReports: 'mrf/reports',
          MrfReportDetails: 'mrf/reports/:reportId',
          MrfReportCreate: 'mrf/reports/new',
        },
      },
      // SND - برامج
      Snd: {
        screens: {
          SndHome: 'snd',
          SndPrograms: 'snd/programs',
          SndProgramDetails: 'snd/programs/:programId',
          SndCaseCreate: 'snd/cases/new',
        },
      },
    },
  },
};

/**
 * Helper function to generate deep link URL
 */
export const generateDeepLink = (path: string): string => {
  return `bthwani://${path}`;
};

/**
 * Common deep link paths
 */
export const DEEP_LINK_PATHS = {
  // DSH
  DSH_ORDER: (orderId: string) => `dsh/orders/${orderId}`,
  DSH_TRACKING: (orderId: string) => `dsh/tracking/${orderId}`,
  DSH_STORE: (storeId: string) => `dsh/stores/${storeId}`,
  
  // KNZ
  KNZ_LISTING: (listingId: string) => `knz/listings/${listingId}`,
  KNZ_CHAT: (threadId: string) => `knz/messages/${threadId}`,
  
  // AMN
  AMN_TRIP: (tripId: string) => `amn/trip/${tripId}`,
  
  // KWD
  KWD_JOB: (jobId: string) => `kwd/jobs/${jobId}`,
  
  // WLT
  WLT_TRANSACTION: (txnId: string) => `wallet/transactions/${txnId}`,
} as const;

export default linking;

