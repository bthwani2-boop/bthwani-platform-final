import pandas as pd

trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
print(f'Total traces: {len(trace_df)}')
print(f'Columns: {trace_df.columns.tolist()}')

trace_col = 'OperationId'
if trace_col in trace_df.columns:
    dsh_traces = trace_df[trace_df[trace_col].astype(str).str.startswith('DSH:')]
    print(f'\nDSH traces: {len(dsh_traces)}')
    print(f'\nLast 10 DSH traces:')
    print(dsh_traces.tail(10)[[trace_col, 'ScreenId', 'SurfaceId']].to_string())

