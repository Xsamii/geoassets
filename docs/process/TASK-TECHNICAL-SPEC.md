# Reusable task specification

Use an existing work item; do not create a document or Skill per task. A specification is planning, not executed code, a test result or approval.

Before implementation, capture the following in one shared task register:

1. Observable outcome and current requirement/acceptance references; distinguish approved behaviour from proposals and future scope.
2. Concrete implementation method and affected components/responsibilities. Divide oversized work into reviewable slices under its existing parent.
3. Data constraints and API operations/contracts, including identifiers, versions and protected fields.
4. Business validation, authorization and security at the server boundary, not only in the UI.
5. Transaction boundary, competing updates, retries, failure recovery and error responses. Identify side effects that cannot share a transaction.
6. Existing task dependencies and safe execution order. Parallelize only work with stable interfaces and separate ownership.
7. Independent test examples, fixtures and negative cases, linked to acceptance criteria; identify real integration boundaries that mocks cannot prove.
8. Definition of Done: reviewed change, required executed checks, defect/fix/retest evidence and traceability. Failed/unrun mandatory checks remain unmet; an exception cannot make them pass.
9. AI authoring/automation responsibilities, human review responsibilities and provisional estimates with explicit units and assumptions. Separate AI elapsed time, human active effort, machine runtime and waiting. Unknown actual tokens/cost remain unknown.

Use shared architecture/security policies by reference, but include the task-specific decisions that change implementation or tests. Check contract references and dependency cycles mechanically. Calibrate forecasts after observed accepted work; do not infer savings from estimates or one sample.
