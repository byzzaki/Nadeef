# API & Events Contract / قائمة الروابط والأحداث المستهدفة

**هذه مواصفات للتنفيذ الإنتاجي المستقبلي، وليست كل endpoints منفّذة بالـbackend التجريبي.** `backend/server.mjs` يدعم GET resources وPOST/PATCH محليين بصورة محدودة فقط.

## 1. التصميم والإلزام

- REST JSON `/api/v1`, Authorization cookie HttpOnly/SameSite/CSRF or secure bearer, server-side RBAC/ABAC per operation and resource.
- Mutations `Idempotency-Key` إلزامي للدفعات، الموافقات، تأكيد الحجز، تسليم العهد، المخزون، السلف والرواتب.
- `If-Match` / `version` لتفادي تضارب التعديل والعمليات القديمة، `409 Conflict` مع current snapshot إذا فقدت المنافسة.
- كل كتابة مهمة تولّد Domain Event خلال نفس Database transaction في **Outbox**؛ worker بعد commit يرسل notifications/schedulers/reports؛ retries مع dedupe.
- Timezone Asia/Baghdad؛ timestamps UTC في DB مع display date local. الحجز slot local date+time+timezone and effective start/end.
- `403 Forbidden` يمنع تعديل viewer والمخزن من المالية وغيرها، حتى لو الـFrontend أخفى زر.

## 2. الموارد والـEndpoints المقترحة

| Resource | Methods | ملاحظات |
| --- | --- | --- |
| `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/me` | POST | معدل محاولة، MFA، session revoke |
| `/users`, `/users/{id}`, `/permissions/{userId}` | GET/POST/PATCH | المدير العام، finance access special audit |
| `/customers`, `/customers/lookup?phone=` | GET/POST/PATCH | تطبيع الرقم، كشف تكرار لا merge قسري |
| `/conversations`, `/conversations/{id}/messages`, `/ai-handoffs` | GET/POST | رسائل من منصات مختلفة، AI silent on human handoff |
| `/leads`, `/leads/{id}/activities`, `/leads/{id}/handoff` | GET/POST/PATCH | فقط مندوب بيانات أولية، CC يثبت |
| `/prices/matrix`, `/prices/quote` | GET/POST | نسخة Pricing Engine، ممنوع double-discount |
| `/bookings/availability`, `/bookings/holds`, `/bookings` | GET/POST | atomically reserve/check with TTL |
| `/bookings/{id}/reschedule`, `/cancel`, `/change-request` | POST | تاريخ/سبب/old-new + urgent notices |
| `/bookings/{id}/notes`, `/visits/{id}/steps`, `/visits/{id}/media` | GET/POST/PATCH | team-only edit, consent/media safety |
| `/teams`, `/teams/{id}/schedule`, `/teams/{id}/staff` | GET/POST/PATCH | سلام يضبط الحضور والفرق والعطل |
| `/field-chats`, `/field-chats/{teamId}/messages` | GET/POST | urgent ack/escalation after 60 minutes |
| `/issues`, `/issues/{id}/escalate`, `/issues/daily-report` | GET/POST | تصعيد سلام ليوسف عند severity/time |
| `/inventory/items`, `/inventory/teams/{id}/balance` | GET | ledger derived balances |
| `/inventory/movements`, `/purchases`, `/purchase-requests` | POST/GET | issue/consume/return/damage, batch cost |
| `/approvals`, `/approvals/{id}/decision` | GET/POST | owner/price/funding/payroll/content |
| `/finance/collections`, `/finance/handovers` | GET/POST | pending, mandatory receipt for bank |
| `/finance/handovers/{id}/verify`, `/dispute` | POST | accountant only, money ledger atomic |
| `/finance/expenses`, `/finance/promo-budgets`, `/finance/recurring` | GET/POST | correct period, no duplicate expense |
| `/payroll/employees`, `/payroll/periods`, `/payroll/advances`, `/payroll/deductions`, `/payroll/bonuses` | GET/POST | salary version and director approval |
| `/marketing/content`, `/marketing/content/{id}/revisions`, `/marketing/metrics` | GET/POST | video and post separate workflow, monthly totals |
| `/marketing/collaborations`, `/sales/contracts` | GET/POST | influencer CRM and periodic B2B visits |
| `/notifications`, `/notifications/{id}/ack`, `/exports/{kind}` | GET/POST | role-specific, per-record and PII controls |
| `/audit` | GET | director only, append-only events |

## 3. موحّد Event Envelope

```json
{
  "eventId": "evt_01H...",
  "type": "booking.rescheduled.v1",
  "occurredAt": "2026-11-30T09:00:00Z",
  "organizationId": "nadeef",
  "actor": {"userId": "callcenter_1", "role": "callcenter"},
  "entity": {"kind": "booking", "id": "ND-1001", "version": 12},
  "correlationId": "req_4...",
  "idempotencyKey": "reschedule:ND-1001:12",
  "data": {"teamId": "T1", "oldStart": "2026-12-02T09:00:00+03:00", "newStart": "2026-12-02T11:00:00+03:00", "reason": "طلب الزبون"}
}
```

After DB commit: NotificationWorker يستخرج المستلمين **من صلاحيات/ملكية الحجز الحالية** ويرسل لقائد الفريق T1، سلام، كول سنتر المعني؛ إذا زاد وقت الحالة حرِج retry push/in-app. Event envelope لا يتضمن كلمة مرور أو معلومات بطاقة. لا تتبع نقرة الشاشة كأنها ضمان وصول الإشعار إلى الجهاز.

## 4. Notification routing by event

| Trigger | To | Priority | SLA or workflow |
| --- | --- | --- | --- |
| `booking.confirmed` | CC, Ops, selected team leader | Normal | after confirmation, location-request task |
| `booking.rescheduled` / `booking.cancelled` | Ops, CC, selected leader | **Urgent** | immediate old/new + reason + ack |
| `booking.field.change_requested` | CC, Ops | Urgent | price/quantity/filter re-quote before customer confirmation |
| `team.chat.urgent.unanswered` | Ops | Critical | if no CC ack after 60 min; no automatic deduction |
| `field.departs` | CC, customer (via official channel) | Normal | approximate ETA with road buffer, opt-out |
| `field.arrives.no_response` | CC | High | 15min; if 30min mark partial/incomplete |
| `visit.completed` | Ops, Accountant, marketing recurring planner | Normal | collection, bonus and inventory events |
| `daily.nextday_jobs.ready` | team leader | High | 18:00 Baghdad, for next day's jobs |
| `stock.future_demand_72h` | Warehouse, Ops | High | roll+filter forecast per team |
| `stock.pickup_reminder_24h` | Team leader | High | pickup required qty net of current team custody |
| `stock.low_stock` | Ops, Warehouse | High | dedupe while low, refresh on stock-in |
| `warehouse.purchase.recorded` | Accountant | Normal | each new batch price, optional receipt |
| `cash.handover.submitted` | Accountant, Ops | High | bank receipt required, pending verification |
| `cash.handover.verified` | Ops, Leader | High | settled atomic |
| `cash.handover.disputed` | Ops, Leader, Accountant | Critical | explicit dispute and no false settlement |
| `funding.requested` | Director | High | amount/items/qty/reason |
| `funding.approved` | Accountant, Ops | High | disburse and reconcile purchase invoices/return |
| `staff.started` / `staff.left` | Accountant, Division Manager, Director | High | immediate salary and account sync |
| `attendance.absence.requested` | Ops | Normal | approve, then Accountant |
| `staff.deduction.recorded` | Accountant and field leader | High | reason, no director details |
| `payroll.approval.requested` | Director | High | monthly net + rewards |
| `advance.requested` | Ops, Accountant, Director | High | approval then disbursement and payroll deduction |
| `content.approval.requested` | Director | Normal | optional only |
| `content.approval.decided` | Marketing | Normal | reflect card stage/status |
| `customer.6month_followup.due` | Marketing (+ customer only if director permits auto) | Normal | from last completed service, suppression list |
| `subscription.due` | Accountant | Normal | don't book cost until payment confirmed |
| `issue.critical.escalated` | Director | Critical | only after ops SLA / severe incident |
| `user.finance_access_granted` | Director | Critical | security event |

All recipients resolver based on person/current ownership, not hard-coded e-mail. Notifications grouped per user by «الكل / عاجل / اختصاص القسم / الموافقات / المالية / الفرق» as applicable; badge read, snooze low, ack critical, timestamps. Expired approvals are resolved by escalation, not silent deletion.

## 5. Price/Booking state flow

**Quote:** DRAFT → PRICED(policyVersion) → APPROVED_IF_NEEDED → CUSTOMER_ACCEPTED → BOOKING_CREATED. Mixed services only one global aggregation discount. Manual maintenance `needs_site_inspection`, B2B private negotiation source. `409` for conflicting slot/date; don't leave ghost hold. For `fixed` flexibility require customer consent to reschedule.

**Booking:** PROPOSED → HOLD(Expires) → CONFIRMED(team slot atomically) → ASSIGNED → ENROUTE → ARRIVED → IN_PROGRESS → COMPLETED | INCOMPLETE | CANCELLED. `VisitCompleted` independent from `PaymentVerified`. Reschedule preserves booking ID and emits `booking.rescheduled`, Audit old and new and actor/time/reason. Cancel >2 from same phone raises `customer.repeat_cancel.alert` **not ban**.

## 6. Financial state flow

- `Field cash collection` credits field custody (team leader), not general treasury confirmed.
- `Physical handoff field→Ops` requires Ops authenticated ack, moving custody.
- `Bank transfer field/Ops→Accountant` requires bank receipt metadata and enters `PENDING_ACCOUNTANT_VERIFICATION`, fee separately, does **not** reduce liability prematurely.
- Accountant verifies actual bank receipt (not only screenshot) then creates double-entry ledger, sends Ops/Leader notifications, records confirmation once.
- Disputes keep liability unclosed and notify both roles; reversal only via reversal record and elevated approval.
- Customer-to-leader card transfers remain in leader custody until transfer to accountant; separate card fees.
- Store `gross`, `fee`, `net`, `verifiedAmount`; accounting report ties back order and source collection. Financial IDs unique, ledger immutable.

## 7. Inventory event flow

- `purchase.created` writes batch receipt price and stock movement in same transaction, alerts Accountant.
- `stock.issued` moves Warehouse balance -> Team balance, no consumption yet.
- `stock.consumed` decreases Team balance, linked to Visit, recognizes COGS once.
- `stock.returned` moves Team -> Warehouse; `stock.damaged` decreases source with reason and approval if significant.
- `team.wrap_rolls` decimal fraction measured in thirds; store integer `thirds` ideally, not float decimal, since each roll = 3 wrapped tanks to avoid rounding drift.
- `team.filters` integer linked to order.filtersQty entered by CC, not assumed one.
- Reorder forecast: max(0, future orders qty - team available), buffer configurable; 72h alerts to Warehouse+Ops, 24h to Leader.

## 8. Scheduled jobs

Use durable queue cron configured in Asia/Baghdad and store execution UUID/idempotency:

- Every local day **18:00**: `next-day-team-briefing`, team-specific bookings for tomorrow; exclude cancelled, include updated notes/priority.
- At booking creation/update and daily sweep: detect wrapping/filter job in next 72h, issue stock demand alerts if teams/warehouse will lack inventory.
- Morning for tomorrow: pickup reminders net of team current stock, with expiry/ack.
- On field arrival no answer: create task at +15m (CC) and +30m (incomplete recommendation + escalation).
- Field urgent message: +60min if no CC acknowledgement → Ops critical.
- End of day: issues report to Ops and optionally digest director for critical.
- Six months after **last completed** tank service: marketing review queue, optional AI automatic send only if director has enabled and customer not opted-out.
- Monthly: payroll draft -> director approve, promo budget usage, fixed subscription reminders, revenue report.

## 9. Price engine contract

Maintain `price_matrix` official snapshot from V2 by service/size/quantity 1..10 (3 tabs), editable by Director/Ops. Additional heater small 60–80L: [35k, 59k, 89k, rest configurable], >80L starts49k and discounted quantity table flexible; tightening filter75k unchanging, replacement filter10k configurable, maintenance site inspection. Mixed order: line pricing by service then **at most one eligible aggregate discount**, transparent quotation. No AI/CC custom price without approval. Snapshot `pricingPolicyVersion` & original quote, show discount line and no duplicate discount on retry.

## 10. Reporting/export contracts

- `GET exports/finance-month?month=...` role accountant/director, PDF A4 RTL, service/area breakdown, current-vs-lifetime, expenses, payroll, net, costs not double counted.
- `GET exports/marketing-month?month=...` Marketing/director, PDF content planned/actual, video/posts, manually recorded platform totals, influencer entries, charts.
- `GET exports/director-summary?from=...&to=...` director only, filtered KPI/charts and approvals.
- `GET exports/booking-day-jpeg?date=...` **callcenter edit permission only**; includes phone/address/location PII, audit export with actor/time/date and signed short-lived URL.
- `GET exports/b2b-contract/{id}` sales team owner/director with appropriate permissions.
- Layout: Nadeef logo aligned correct, white margin, avoid split sections, date, currency IQD, footer page, ensure print Arabic font embed licensing.
