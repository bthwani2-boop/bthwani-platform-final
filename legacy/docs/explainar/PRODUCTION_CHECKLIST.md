# Production Deployment Checklist

**تاريخ الإصدار**: 2025-01-15  
**الخدمات**: SRV-ARB-01, SRV-SND-01

---

## ✅ Pre-Deployment Checklist

### Environment Setup
- [ ] Database connection verified
- [ ] Environment variables configured
- [ ] Backup directory created
- [ ] Logs directory configured
- [ ] Monitoring tools ready

### Code Review
- [ ] All migrations reviewed
- [ ] No breaking changes
- [ ] Dependencies updated
- [ ] Tests passed (if available)

### Documentation
- [ ] Deployment guide reviewed
- [ ] Rollback plan documented
- [ ] Team notified

---

## 🚀 Deployment Steps

### Step 1: Backup
- [ ] Database backup created
- [ ] Backup file verified
- [ ] Backup location documented

### Step 2: Migrations
- [ ] SND migrations applied:
  - [ ] `snd_providers` table created
  - [ ] `snd_requests` table updated
- [ ] ARB migrations verified (no new migrations needed)
- [ ] Migration errors checked

### Step 3: Verification
- [ ] Tables verified:
  - [ ] `snd_providers` exists
  - [ ] `snd_requests` updated correctly
  - [ ] `booking_amendments` exists (ARB)
- [ ] Constraints verified
- [ ] Indexes created

### Step 4: Application
- [ ] Application started
- [ ] Health checks passed
- [ ] API endpoints accessible

### Step 5: Testing
- [ ] ARB endpoints tested:
  - [ ] Amendments endpoints
  - [ ] Bookings endpoints
- [ ] SND endpoints tested:
  - [ ] Provider endpoints
  - [ ] Admin endpoints
- [ ] Scheduled jobs verified

---

## 📊 Post-Deployment Checklist

### Monitoring
- [ ] Logs monitored
- [ ] Errors checked
- [ ] Performance metrics reviewed
- [ ] Scheduled jobs running

### Validation
- [ ] ARB service functional
- [ ] SND service functional
- [ ] No critical errors
- [ ] User acceptance (if applicable)

### Documentation
- [ ] Deployment documented
- [ ] Issues logged
- [ ] Performance baseline recorded

---

## 🔄 Rollback Plan

If issues occur:
1. [ ] Stop application
2. [ ] Restore database from backup
3. [ ] Verify rollback
4. [ ] Document issues
5. [ ] Plan fixes

---

## 📝 Notes

- Backup location: `./backups/backup_before_production_YYYYMMDD_HHMMSS.sql`
- Deployment time: ___________
- Deployed by: ___________
- Issues encountered: ___________

---

**Status**: ⬜ Pending | ⬜ In Progress | ⬜ Completed | ⬜ Failed

