# C4 — مستوى السياق
```mermaid
graph LR
  subgraph Users
    M[Marketing User]
    O[Ops Manager]
    F[Finance Officer]
    S[Support Agent]
    D[Developer/QA]
  end
  CC[Command Center (Portable)]
  M-->CC
  O-->CC
  F-->CC
  S-->CC
  D-->CC
```
