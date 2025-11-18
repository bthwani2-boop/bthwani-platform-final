#!/usr/bin/env python3
"""
Parse GUARDS.md and generate comprehensive GUARDS_REGISTRY.json
"""
import json
import re
from pathlib import Path
from typing import Dict, List, Any
from datetime import datetime

def parse_guards_md(file_path: str) -> Dict[str, Any]:
    """Parse GUARDS.md file and extract all guards"""
    
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    guards = []
    categories_map = {
        "Chat and Governance": "chat_and_governance",
        "Global Invariants": "global_invariants",
        "CI/CD and Supply Chain": "cicd_supply_chain",
        "OpenAPI and Contracts": "openapi_contracts",
        "Data and DB": "data_db",
        "Security and Ops": "security_ops",
        "UI/Web/Mobile": "ui_web_mobile",
        "Attachments and Media": "attachments_media",
        "Notifications and Observability": "notifications_observability",
        "Fraud, Risk, and Legal": "fraud_risk_legal",
        "Performance and Testing": "performance_testing",
        "Experiments and Providers": "experiments_providers",
        "Advanced RBAC/ABAC": "advanced_rbac_abac",
        "Build Structure and Guidance": "build_structure",
        "Service-Specific": "service_specific",
        "Final/Operational": "final_operational",
        "Guards Control Plane": "guards_control_plane"
    }
    
    current_category = None
    current_category_key = None
    
    # Pattern to match guard definitions: - G-NAME — description
    guard_pattern = re.compile(r'^[-•]\s*(G-[A-Z0-9/≤≥=<>-]+)\s*[—–-]\s*(.+)$', re.MULTILINE)
    
    # Find all guard definitions
    for match in guard_pattern.finditer(content):
        guard_id = match.group(1).strip()
        description = match.group(2).strip()
        
        # Determine category based on context
        guard_category = "final_operational"  # default
        
        # Try to find category from context
        guard_start = match.start()
        section_start = content.rfind('##', 0, guard_start)
        if section_start != -1:
            section_end = content.find('\n', section_start)
            section_title = content[section_start:section_end].strip()
            if section_title.startswith('##'):
                section_name = section_title.replace('##', '').strip()
                guard_category = categories_map.get(section_name, "final_operational")
        
        # Determine priority
        priority = "medium"
        if any(keyword in guard_id for keyword in ['SECRET', 'SECURITY', 'RBAC', 'AUDIT', 'PRIVACY', 'PII', 'LEDGER', 'PAYMENT']):
            priority = "critical"
        elif any(keyword in guard_id for keyword in ['CHAT', 'SSOT', 'TRACE', 'PARITY', 'OAS', 'API']):
            priority = "high"
        
        # Determine status
        status = "active"
        if "BLOCK" in guard_id or "ENFORCE" in guard_id or "REQUIRED" in guard_id:
            status = "enforced"
        
        guard = {
            "id": guard_id,
            "name": guard_id.replace('G-', '').replace('-', ' ').title(),
            "name_ar": description,
            "description": description,
            "description_en": "",  # Will be filled if English version exists
            "category": guard_category,
            "priority": priority,
            "status": status,
            "enabled": True,
            "phase": "runtime",  # pre, during, post, runtime
            "scope": ["all"],  # all, service-specific, etc.
            "dependencies": [],
            "related_guards": [],
            "implementation": {
                "type": "policy",  # policy, code, config, script
                "location": "",
                "enforcement_point": "runtime"
            },
            "metrics": {
                "violations_count": 0,
                "last_violation": None,
                "compliance_rate": 100.0
            },
            "metadata": {
                "created_at": datetime.now().isoformat(),
                "updated_at": datetime.now().isoformat(),
                "source": "GUARDS.md"
            }
        }
        
        # Determine phase
        if "CHAT" in guard_id:
            if "PRE" in guard_id or "BEFORE" in guard_id or "SNAPSHOT-PRE" in guard_id:
                guard["phase"] = "pre"
            elif "POST" in guard_id or "AFTER" in guard_id or "SNAPSHOT-POST" in guard_id:
                guard["phase"] = "post"
            elif "DURING" in guard_id or "LIVE" in guard_id:
                guard["phase"] = "during"
            else:
                guard["phase"] = "runtime"
        
        guards.append(guard)
    
    return guards

def create_guards_registry(guards: List[Dict]) -> Dict[str, Any]:
    """Create comprehensive guards registry structure"""
    
    # Group guards by category
    categories = {}
    for guard in guards:
        cat = guard["category"]
        if cat not in categories:
            categories[cat] = []
        categories[cat].append(guard["id"])
    
    registry = {
        "version": "2.0.0",
        "generated_at": datetime.now().isoformat(),
        "generator": "GUARDS.md Comprehensive Parser",
        "total_guards": len(guards),
        "metadata": {
            "source": "GUARDS.md from Downloads",
            "analysis_date": datetime.now().strftime("%Y-%m-%d"),
            "platform": "BThwani Platform",
            "language": "ar",
            "timezone": "Asia/Aden"
        },
        "categories": {
            "chat_and_governance": {
                "name": "Chat and Governance",
                "name_ar": "الدردشة والحوكمة",
                "description": "حُرّاس الدردشة والحوكمة - إدارة الجلسات والقرارات والاعتمادات",
                "priority": "critical",
                "guards": []
            },
            "global_invariants": {
                "name": "Global Invariants",
                "name_ar": "الحُرّاس العالمية الثابتة",
                "description": "الحُرّاس العالمية الثابتة التي تطبق على كل النظام",
                "priority": "critical",
                "guards": []
            },
            "cicd_supply_chain": {
                "name": "CI/CD and Supply Chain",
                "name_ar": "CI/CD وسلسلة التوريد",
                "description": "حُرّاس CI/CD وسلسلة التوريد والأمان",
                "priority": "high",
                "guards": []
            },
            "openapi_contracts": {
                "name": "OpenAPI and Contracts",
                "name_ar": "OpenAPI والعقود",
                "description": "حُرّاس OpenAPI والعقود والواجهات",
                "priority": "high",
                "guards": []
            },
            "data_db": {
                "name": "Data and DB",
                "name_ar": "البيانات وقواعد البيانات",
                "description": "حُرّاس البيانات وقواعد البيانات والخصوصية",
                "priority": "critical",
                "guards": []
            },
            "security_ops": {
                "name": "Security and Ops",
                "name_ar": "الأمان والتشغيل",
                "description": "حُرّاس الأمان والتشغيل والبنية التحتية",
                "priority": "critical",
                "guards": []
            },
            "ui_web_mobile": {
                "name": "UI/Web/Mobile",
                "name_ar": "الواجهات والويب والموبايل",
                "description": "حُرّاس الواجهات والويب والموبايل والإتاحة",
                "priority": "high",
                "guards": []
            },
            "attachments_media": {
                "name": "Attachments and Media",
                "name_ar": "المرفقات والوسائط",
                "description": "حُرّاس المرفقات والوسائط والأمان",
                "priority": "high",
                "guards": []
            },
            "notifications_observability": {
                "name": "Notifications and Observability",
                "name_ar": "الإشعارات والملاحظة",
                "description": "حُرّاس الإشعارات والملاحظة والقياس",
                "priority": "high",
                "guards": []
            },
            "fraud_risk_legal": {
                "name": "Fraud, Risk, and Legal",
                "name_ar": "الاحتيال والمخاطر والقانونية",
                "description": "حُرّاس الاحتيال والمخاطر والامتثال القانوني",
                "priority": "critical",
                "guards": []
            },
            "performance_testing": {
                "name": "Performance and Testing",
                "name_ar": "الأداء والاختبارات",
                "description": "حُرّاس الأداء والاختبارات والجودة",
                "priority": "high",
                "guards": []
            },
            "experiments_providers": {
                "name": "Experiments and Providers",
                "name_ar": "التجارب والمزوّدين",
                "description": "حُرّاس التجارب والمزوّدين والتكاملات",
                "priority": "medium",
                "guards": []
            },
            "advanced_rbac_abac": {
                "name": "Advanced RBAC/ABAC",
                "name_ar": "RBAC/ABAC المتقدمة",
                "description": "حُرّاس RBAC/ABAC المتقدمة والصلاحيات",
                "priority": "critical",
                "guards": []
            },
            "build_structure": {
                "name": "Build Structure and Guidance",
                "name_ar": "بنية البناء والإرشاد",
                "description": "حُرّاس بنية البناء والإرشاد والتوجيه",
                "priority": "high",
                "guards": []
            },
            "service_specific": {
                "name": "Service-Specific",
                "name_ar": "خاصة بالخدمات",
                "description": "حُرّاس خاصة بالخدمات (DSH, ESF, KNZ, KWD, AMN, SND, MRF, ARB, WLT)",
                "priority": "high",
                "guards": []
            },
            "final_operational": {
                "name": "Final/Operational",
                "name_ar": "نهائية وتشغيلية",
                "description": "حُرّاس نهائية وتشغيلية وإدارة الحوادث",
                "priority": "high",
                "guards": []
            },
            "guards_control_plane": {
                "name": "Guards Control Plane",
                "name_ar": "لوحة تحكم الحراس",
                "description": "حُرّاس لوحة تحكم الحراس وإدارتها",
                "priority": "critical",
                "guards": []
            }
        },
        "guards": guards
    }
    
    # Populate category guards lists
    for guard in guards:
        cat = guard["category"]
        if cat in registry["categories"]:
            registry["categories"][cat]["guards"].append(guard["id"])
    
    return registry

if __name__ == "__main__":
    # Path to GUARDS.md file
    guards_md_path = r"C:\Users\b\Downloads\GUARDS.md"
    output_path = Path(__file__).parent.parent.parent / "registry" / "GUARDS_REGISTRY.json"
    
    print(f"Parsing {guards_md_path}...")
    guards = parse_guards_md(guards_md_path)
    print(f"Found {len(guards)} guards")
    
    print("Creating registry...")
    registry = create_guards_registry(guards)
    
    print(f"Writing to {output_path}...")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(registry, f, ensure_ascii=False, indent=2)
    
    print(f"Done! Created registry with {registry['total_guards']} guards")

