# KNZ APP-USER Navigator & Screens Reference

**Status**: Reference only — for future frontend implementation  
**Delete if**: Not needed for frontend implementation

---

## Structure

```
apps/app-user/src/features/knz/
  ├── navigation/
  │   └── KnzNavigator.tsx          # Main navigator (Stack/Tab for buyer + seller)
  └── screens/
      ├── KnzHomeScreen.tsx          # APP-USER-KNZ-01
      ├── KnzCategoriesScreen.tsx    # APP-USER-KNZ-02
      ├── KnzSearchScreen.tsx        # APP-USER-KNZ-03
      ├── KnzListingDetailsScreen.tsx # APP-USER-KNZ-04
      ├── KnzCreateOrderScreen.tsx   # APP-USER-KNZ-05
      ├── KnzOrdersScreen.tsx        # APP-USER-KNZ-06
      ├── KnzMessagesScreen.tsx      # APP-USER-KNZ-07 (buyer)
      ├── KnzChatThreadScreen.tsx    # APP-USER-KNZ-08 (buyer)
      ├── KnzFavoritesScreen.tsx     # APP-USER-KNZ-09
      ├── KnzReportAbuseScreen.tsx   # APP-USER-KNZ-10
      ├── KnzMyListingsScreen.tsx    # APP-USER-KNZ-11 (seller)
      ├── KnzEditListingScreen.tsx   # APP-USER-KNZ-12 (seller)
      ├── KnzSellerOrdersScreen.tsx  # APP-USER-KNZ-13
      ├── KnzSellerMessagesScreen.tsx # APP-USER-KNZ-14
      ├── KnzSellerChatThreadScreen.tsx # APP-USER-KNZ-15
      └── KnzSellerPerformanceScreen.tsx # APP-USER-KNZ-16 (optional)
```

## Constraints

- **Role**: All screens use `user` role only (no `partner_*` roles)
- **No coupons**: No `coupon_code`, `discount`, or discount-related fields in any KNZ DTOs/UI
- **Routes**: Match `docs/knz/KNZ_SCREENS_CATALOG.csv`
- **RBAC**: See `docs/security/RBAC_MATRIX_KNZ.csv`

## Notes

- This is a **reference only** for future frontend implementation
- All screen IDs and routes are already defined in `KNZ_SCREENS_CATALOG.csv`
- Delete this file if not needed for frontend work

