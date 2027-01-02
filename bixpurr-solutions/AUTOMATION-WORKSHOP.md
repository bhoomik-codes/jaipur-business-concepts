# Bixpurr Solutions — Automation Workshop

Four independent executable business automation demos. Unlike a product screenshot or animated flowchart, the browser and file-triggered runner execute the same deterministic workflow engine on actual input objects. Sample input is fictional. No client data, credentials, external service connections, paid APIs, message delivery, or purchases.

## Workflows

| Workflow | Trigger | Decision and output |
|---|---|---|
| Lead intake | New form batch | Validate email, deduplicate normalized addresses, score budget/urgency/service, route owner, produce review drafts |
| Invoice reconciliation | Accounting and payment export | Compare integer paise; flag duplicate/unmatched transactions and overpayments; prepare overdue reminders |
| Ticket triage | Support ticket batch | Keyword category/urgency, day-level elapsed SLA, review/escalation queue |
| Inventory reorder | Stock snapshot | Compare available plus incoming against reorder point, calculate target replenishment, flag invalid thresholds |

## Execute

Open `automations.html` via a static HTTP server. Choose a workflow, edit input rows or load a JSON event, click Run, inspect stages/output/exceptions, export records CSV and full audit JSON. Data stays in the browser; avoid uploading sensitive or real personal data to public demo environments.

The same engine supports a local scheduled job or file trigger using Node.js 20+ (no dependencies):

```sh
node --test automation.test.mjs
node --input-type=module -e "import {demos} from './automation-engine.mjs'; import {writeFileSync} from 'node:fs'; writeFileSync('lead-input.json',JSON.stringify(demos.leads,null,2))"
node automation-runner.mjs leads lead-input.json lead-output.json
node automation-runner.mjs leads lead-input.json lead-output.json --watch
```

The watch runner checks every two seconds and processes only changed input content within the process, writing JSON and CSV via temporary files. All four workflow IDs work with their matching example shapes. On restart, input is reviewed again; no outbound side effects occur. Scheduled execution can use a system scheduler. Treat the two output files as independently replaced files; JSON is the audit manifest. Do not run multiple watchers targeting the same output. This is a demo runner, not a multi-tenant orchestration service.

## Production adaptation

Before connecting a customer's CRM/accounting/ERP/helpdesk: agree the real schema, auth scopes, retention, routing/approval policy, retry and idempotency keys, durable state, monitoring and recovery. Use test accounts and approved connectors. Real outbound messages and purchase orders are out of scope for this demo. Lead scoring uses transparent rules, not AI, and should be tailored. Invoice reconciliation requires exact IDs and flags anomalies; doesn't infer financial transactions or certify accounting. Ticket SLA is calendar-day granularity (UTC review date), not a real-time business-hours SLA. Inventory uses a simple projected stock rule, not demand forecasting.

## Reference research

- [n8n: lead management](https://n8n.io/automate-lead-management/): trigger, enrichment/scoring, routing and downstream action patterns.
- [Make template gallery](https://www.make.com/templates): process-based categories and recognizable integration stages.
- [Zapier CRM case study](https://zapier.com/blog/toyota-orlando-automation-crm-lead-workflows/): present a specific operational problem and measurable real results, not generic software claims.
- [Make support ticket management](https://www.make.com/en/automate/support-ticket-management): routing and responding to helpdesk requests.

The Bixpurr implementation is original JavaScript, not imported or copied from third-party templates. Reference organizations do not endorse this project.
