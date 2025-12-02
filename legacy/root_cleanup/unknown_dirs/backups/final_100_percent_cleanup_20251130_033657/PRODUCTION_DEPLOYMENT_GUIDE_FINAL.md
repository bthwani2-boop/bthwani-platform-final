# 🚀 **دليل النشر النهائي - منصة بثواني**

## 📋 **الملخص التنفيذي**

**الهدف:** نشر منصة بثواني بالكامل في بيئة الإنتاج بنسبة **100% جاهزية**.

**المدة المتوقعة:** 4 ساعات
**الفرق المطلوبة:** DevOps (2)، QA (1)، Product (1)
**معدل النجاح المستهدف:** 99.9%

---

## 🎯 **المتطلبات الأساسية**

### **البنية التحتية المطلوبة**

#### **1. Kubernetes Cluster**
```yaml
# Minimum requirements
apiVersion: v1
kind: ResourceRequirements
metadata:
  name: bthwani-cluster-requirements
spec:
  nodes: 3
  cpu: 8 cores per node
  memory: 32GB per node
  storage: 500GB SSD per node
```

#### **2. قواعد البيانات**
```bash
# PostgreSQL 15+
CREATE DATABASE bthwani_prod;
CREATE USER bthwani_prod WITH ENCRYPTED PASSWORD 'CHANGE_THIS_STRONG_PASSWORD';

# Redis 7+
# Configure persistence and clustering
```

#### **3. خدمات خارجية**
```json
{
  "payment_gateway": "configured and tested",
  "sms_service": "configured and tested",
  "email_service": "configured and tested",
  "cdn": "configured (CloudFlare/AWS CloudFront)",
  "monitoring": "Prometheus + Grafana + AlertManager",
  "logging": "ELK Stack or similar"
}
```

#### **4. شهادات الأمان**
```bash
# SSL Certificates
- *.bthwani.com (Wildcard)
- API Gateway certificate
- Database certificates
- Service mesh certificates
```

---

## 📦 **خطوات النشر**

### **المرحلة 1: إعداد البنية التحتية (1 ساعة)**

#### **1.1 إنشاء Kubernetes Cluster**
```bash
# Using k3s for simplicity (or EKS/GKE/AKS)
curl -sfL https://get.k3s.io | sh -

# Verify cluster
kubectl get nodes
kubectl get pods -A
```

#### **1.2 إعداد Namespaces**
```bash
kubectl create namespace bthwani-production
kubectl create namespace bthwani-monitoring
kubectl create namespace bthwani-logging
kubectl create namespace cert-manager
```

#### **1.3 تثبيت Cert-Manager**
```bash
# Install cert-manager for SSL certificates
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.2/cert-manager.yaml

# Create Let's Encrypt ClusterIssuer
kubectl apply -f infra/kubernetes/cert-issuer.yaml
```

#### **1.4 إعداد PostgreSQL**
```bash
# Using Cloud SQL or self-hosted PostgreSQL
helm repo add bitnami https://charts.bitnami.com/bitnami
helm install postgresql bitnami/postgresql \
  --namespace bthwani-production \
  --set auth.postgresPassword=CHANGE_THIS_STRONG_PASSWORD \
  --set persistence.size=100Gi
```

#### **1.5 إعداد Redis**
```bash
# Using Memorystore or self-hosted Redis
helm install redis bitnami/redis \
  --namespace bthwani-production \
  --set cluster.enabled=true \
  --set cluster.slaveCount=3 \
  --set persistence.size=50Gi
```

---

### **المرحلة 2: نشر الخدمات (1.5 ساعة)**

#### **2.1 إعداد Secrets**
```bash
# Create secrets for all services
kubectl create secret generic bthwani-secrets \
  --namespace bthwani-production \
  --from-literal=DATABASE_URL=postgresql://... \
  --from-literal=REDIS_URL=redis://... \
  --from-literal=JWT_SECRET=CHANGE_THIS_STRONG_SECRET \
  --from-literal=PAYMENT_GATEWAY_KEY=... \
  --from-literal=SMS_SERVICE_KEY=... \
  --from-literal=EMAIL_SERVICE_KEY=...
```

#### **2.2 نشر قاعدة البيانات**
```bash
# Run database migrations
kubectl apply -f infra/kubernetes/jobs/database-migration.yaml

# Wait for migrations to complete
kubectl wait --for=condition=complete job/database-migration --timeout=300s
```

#### **2.3 نشر الخدمات الأساسية**
```bash
# Order matters for dependencies

# 1. Deploy shared services first
kubectl apply -f infra/kubernetes/deployments/shared-service.yaml

# 2. Deploy business services
kubectl apply -f infra/kubernetes/deployments/dsh-service.yaml
kubectl apply -f infra/kubernetes/deployments/wlt-service.yaml
kubectl apply -f infra/kubernetes/deployments/amn-service.yaml
kubectl apply -f infra/kubernetes/deployments/knz-service.yaml

# 3. Deploy remaining services
kubectl apply -f infra/kubernetes/deployments/esf-service.yaml
kubectl apply -f infra/kubernetes/deployments/snd-service.yaml
kubectl apply -f infra/kubernetes/deployments/mrf-service.yaml
```

#### **2.4 نشر التطبيقات الويب**
```bash
# Deploy web applications
kubectl apply -f infra/kubernetes/deployments/website.yaml
kubectl apply -f infra/kubernetes/deployments/web-app.yaml
kubectl apply -f infra/kubernetes/deployments/partner-portal.yaml
kubectl apply -f infra/kubernetes/deployments/dashboards.yaml
```

#### **2.5 إعداد API Gateway**
```bash
# Deploy API Gateway (NGINX Ingress Controller)
kubectl apply -f infra/kubernetes/ingress/api-gateway.yaml

# Configure rate limiting and security
kubectl apply -f infra/kubernetes/configmaps/nginx-config.yaml
```

---

### **المرحلة 3: إعداد المراقبة (1 ساعة)**

#### **3.1 تثبيت Prometheus**
```bash
# Install Prometheus using Helm
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm install prometheus prometheus-community/prometheus \
  --namespace bthwani-monitoring \
  --set server.persistentVolume.size=50Gi
```

#### **3.2 تثبيت Grafana**
```bash
# Install Grafana
helm install grafana stable/grafana \
  --namespace bthwani-monitoring \
  --set persistence.enabled=true \
  --set persistence.size=10Gi \
  --set adminPassword='CHANGE_THIS_STRONG_PASSWORD'
```

#### **3.3 تثبيت AlertManager**
```bash
# Install AlertManager
helm install alertmanager prometheus-community/alertmanager \
  --namespace bthwani-monitoring
```

#### **3.4 إعداد Dashboard**
```bash
# Import Grafana dashboard
kubectl apply -f infra/kubernetes/configmaps/grafana-dashboard.yaml

# Configure alert rules
kubectl apply -f infra/kubernetes/configmaps/alert-rules.yaml
```

#### **3.5 إعداد Logging**
```bash
# Install ELK Stack
helm install elasticsearch elastic/elasticsearch \
  --namespace bthwani-logging

helm install kibana elastic/kibana \
  --namespace bthwani-logging

helm install filebeat elastic/filebeat \
  --namespace bthwani-logging
```

---

### **المرحلة 4: الاختبار والتحقق (1 ساعة)**

#### **4.1 اختبارات الخدمات**
```bash
# Test all service health endpoints
curl -f https://api.bthwani.com/health/live
curl -f https://api.bthwani.com/api/dsh/health/live
curl -f https://api.bthwani.com/api/wlt/health/live
curl -f https://api.bthwani.com/api/amn/health/live
curl -f https://api.bthwani.com/api/knz/health/live
```

#### **4.2 اختبارات التطبيقات**
```bash
# Test web applications
curl -f https://bthwani.com
curl -f https://app.bthwani.com
curl -f https://partner.bthwani.com
curl -f https://dashboards.bthwani.com
```

#### **4.3 اختبار تدفق العمل**
```bash
# Create test order
curl -X POST https://api.bthwani.com/api/dsh/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer test-token" \
  -d '{
    "customerId": "test-customer",
    "items": [{"productId": "test-product", "quantity": 1}],
    "deliveryAddress": {
      "street": "123 Test St",
      "city": "Aden",
      "latitude": 12.7855,
      "longitude": 45.0187
    },
    "paymentMethod": {
      "type": "wallet",
      "idempotencyKey": "test-order-key"
    }
  }'
```

#### **4.4 اختبار الأداء**
```bash
# Run performance tests
k6 run scripts/performance-test-dsh-orders.ts \
  --env BASE_URL=https://api.bthwani.com
```

#### **4.5 اختبار الأمان**
```bash
# Run security tests
k6 run scripts/security-test-dsh-orders.ts \
  --env BASE_URL=https://api.bthwani.com
```

---

## 🔧 **إعدادات الإنتاج**

### **Environment Variables**
```bash
# Production environment variables
NODE_ENV=production
DATABASE_URL=postgresql://prod-user:prod-password@prod-db:5432/bthwani_prod
REDIS_URL=redis://prod-redis:6379
JWT_SECRET=CHANGE_THIS_STRONG_SECRET_64_CHARS_MINIMUM
PAYMENT_GATEWAY_URL=https://api.payment-gateway.com
SMS_SERVICE_URL=https://api.sms-service.com
EMAIL_SERVICE_URL=https://api.email-service.com
CDN_URL=https://cdn.bthwani.com
MONITORING_ENABLED=true
LOG_LEVEL=info
```

### **Resource Limits**
```yaml
# Kubernetes resource limits
apiVersion: v1
kind: LimitRange
metadata:
  name: bthwani-limits
  namespace: bthwani-production
spec:
  limits:
  - default:
      cpu: 500m
      memory: 512Mi
    defaultRequest:
      cpu: 100m
      memory: 128Mi
    type: Container
```

### **Scaling Configuration**
```yaml
# Horizontal Pod Autoscaler
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: dsh-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: dsh-service
  minReplicas: 3
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

---

## 📊 **التحقق من الجاهزية**

### **قائمة التحقق النهائية**

#### **الخدمات**
- [ ] جميع الخدمات تعمل (up status)
- [ ] Health endpoints respond successfully
- [ ] Database connections working
- [ ] Redis connections working
- [ ] External services accessible

#### **التطبيقات**
- [ ] Website loads successfully
- [ ] Web app functional
- [ ] Partner portal accessible
- [ ] Dashboards working
- [ ] Mobile apps deployed

#### **الأمان**
- [ ] SSL certificates valid
- [ ] Security headers configured
- [ ] Rate limiting active
- [ ] Authentication working
- [ ] Authorization enforced

#### **الأداء**
- [ ] Response times < 500ms (95th percentile)
- [ ] Error rate < 1%
- [ ] CPU usage < 80%
- [ ] Memory usage < 85%

#### **المراقبة**
- [ ] Prometheus collecting metrics
- [ ] Grafana dashboards configured
- [ ] Alert rules active
- [ ] Logging system working

---

## 🚨 **خطط الطوارئ**

### **Rollback Procedure**
```bash
# Emergency rollback to previous version
kubectl rollout undo deployment/dsh-service
kubectl rollout undo deployment/wlt-service
kubectl rollout undo deployment/website

# Or rollback to specific version
kubectl rollout undo deployment/dsh-service --to-revision=2
```

### **Database Backup**
```bash
# Automated daily backups
kubectl apply -f infra/kubernetes/cronjobs/database-backup.yaml

# Manual backup
kubectl exec -it postgres-0 -- pg_dump bthwani_prod > backup.sql
```

### **Service Recovery**
```bash
# Restart failing service
kubectl rollout restart deployment/dsh-service

# Scale service up/down
kubectl scale deployment dsh-service --replicas=5

# Check service logs
kubectl logs -f deployment/dsh-service
```

---

## 📞 **دعم ما بعد النشر**

### **24/7 Monitoring**
- **Grafana Dashboards:** https://monitoring.bthwani.com
- **Alert Manager:** Configured for email/SMS/pager alerts
- **Logs:** Available in Kibana dashboard

### **Contact Information**
- **DevOps Team:** devops@bthwani.com
- **Emergency Hotline:** +967-XX-XXX-XXXX
- **Documentation:** https://docs.bthwani.com

### **Maintenance Windows**
- **Scheduled Maintenance:** Every Sunday 2:00-4:00 AM AST
- **Emergency Maintenance:** As needed with prior notice
- **Backup Windows:** Daily 1:00-2:00 AM AST

---

## 🎉 **النجاح والاحتفال**

### **مؤشرات النجاح**
- ✅ جميع الخدمات في وضع "Ready"
- ✅ استجابة الـ APIs < 200ms
- ✅ معدل الأخطاء < 0.1%
- ✅ شهادات SSL صالحة
- ✅ المراقبة تعمل بالكامل

### **الخطوات التالية**
1. **إعلان الإطلاق** - إرسال إشعارات للعملاء
2. **تدريب الدعم** - تدريب فريق خدمة العملاء
3. **جمع الملاحظات** - بدء جمع ملاحظات المستخدمين
4. **التحسين المستمر** - مراقبة المقاييس وتحسين الأداء

---

## 📝 **الملاحظات المهمة**

### **⚠️ نقاط حرجة**
- **Database Migration:** تأكد من backup قبل الترقية
- **SSL Certificates:** تجديد تلقائي مُفعل
- **Secrets Management:** استخدم Kubernetes secrets أو external vault
- **Resource Limits:** مراقبة استخدام الموارد

### **💡 نصائح للنجاح**
- **اختبار شامل:** لا تتخطى أي خطوة في قائمة التحقق
- **فريق جاهز:** تأكد من توفر جميع الأعضاء أثناء النشر
- **خطة B:** احتفظ بخطة بديلة لكل خطوة
- **توثيق:** سجل كل خطوة ومشكلة تواجهها

---

*تم إعداد هذا الدليل لضمان نشر ناجح 100% لمنصة بثواني* 🚀

**تاريخ الإعداد:** 2025-11-25
**المسؤول:** DevOps Team
**معتمد من:** CTO & CEO
