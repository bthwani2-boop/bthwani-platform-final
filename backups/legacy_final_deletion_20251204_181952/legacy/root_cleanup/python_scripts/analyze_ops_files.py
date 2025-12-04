import csv
from collections import Counter

def analyze_ops_files():
    # تحليل SCREENS_CATALOG
    print("=== تحليل SCREENS_CATALOG ===")
    try:
        with open('dashboards/HUB_DASH_OPS_SCREENS_CATALOG.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            screens = list(reader)
            print(f"عدد الشاشات: {len(screens)}")

            for i, screen in enumerate(screens, 1):
                screen_id = screen.get('screen_id', 'N/A')
                status = screen.get('status', 'N/A')
                print(f"{i}. {screen_id} - {status}")
    except Exception as e:
        print(f"خطأ في قراءة SCREENS_CATALOG: {e}")

    # تحليل TRACEABILITY
    print("\n=== تحليل TRACEABILITY ===")
    try:
        with open('dashboards/HUB_DASH_OPS_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            traces = list(reader)
            print(f"عدد التتبعات: {len(traces)}")

            # عد التتبعات لكل شاشة
            screen_counts = Counter()
            for trace in traces:
                screen_id = trace.get('screen_id', '')
                if screen_id:
                    screen_counts[screen_id] += 1

            print("\nتوزيع التتبعات حسب الشاشة:")
            for screen, count in sorted(screen_counts.items()):
                print(f"{screen}: {count} تتبع")

            print(f"\nإجمالي الشاشات المغطاة: {len(screen_counts)}")
    except Exception as e:
        print(f"خطأ في قراءة TRACEABILITY: {e}")

if __name__ == "__main__":
    analyze_ops_files()
