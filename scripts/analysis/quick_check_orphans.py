import pandas as pd

trace = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
ops = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')

trace_ops = set(trace['OperationId'].dropna().astype(str))
catalog_ops = set(ops['op_uid'].astype(str))
orphan_ops = trace_ops - catalog_ops

trace_screens = set(trace['ScreenId'].dropna().astype(str))
catalog_screens = set(screens['ScreenId'].astype(str))
orphan_screens = trace_screens - catalog_screens

print(f"Orphan ops: {len(orphan_ops)}")
print(f"Orphan screens: {len(orphan_screens)}")
print(f"Total traces: {len(trace)}")

traces_w_orphan_ops = len(trace[trace['OperationId'].isin(orphan_ops)])
traces_w_orphan_screens = len(trace[trace['ScreenId'].isin(orphan_screens)])

print(f"Traces with orphan ops: {traces_w_orphan_ops} ({traces_w_orphan_ops/len(trace)*100:.1f}%)")
print(f"Traces with orphan screens: {traces_w_orphan_screens} ({traces_w_orphan_screens/len(trace)*100:.1f}%)")

