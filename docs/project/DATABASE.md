# WikiForge Veritabanı Şeması

PostgreSQL + Prisma. Tam şema: `backend/prisma/schema.prisma`.

## Enum'lar
- `UserRole`: admin, editor, analyst, viewer
- `PlanTier`: free, pro, business
- `PageStatus`: draft, published, closed
- `BlockType`: short_text, long_text, email, phone, number, single_choice, multiple_choice,
  dropdown, rating, yes_no, date, file_upload, payment
- `SessionStatus`: partial, completed
- `LogicOperator`: equals, not_equals, contains, greater_than, less_than, is_answered
- `LogicAction`: jump_to_question, skip_to_end

## Tablolar (özet)
| Tablo | Anahtar alanlar | İlişkiler |
|-------|-----------------|-----------|
| User | email (unique), password, name, role | TeamMember, Form (creator), AuditLog |
| Organization | slug (unique), planTier, maxPages, monthlySessionLimit, sessionCredits, sessionsThisMonth, brandingRemoved, analyticsEnabled | Form, TeamMember, AuditLog |
| TeamMember | (organizationId, userId) unique, role | Organization, User |
| Form | slug (unique), status, themeColor, kvkk* , retentionDays, viewCount | Question, Response, LogicJump |
| Question | type, title, options (JSON str), position, min/maxValue | Answer, LogicJump |
| LogicJump | operator, value, action, targetQuestionId | Form, Question |
| Response | status, readerEmail, anonymized, kvkkConsent, timeOnPageSec | Answer |
| Answer | value | Response, Question |
| AuditLog | action, entityType, entityId, metadata | Organization, User |

## Önemli kısıtlar
- `Form.slug` ve `Organization.slug` benzersiz.
- `TeamMember (organizationId, userId)` bileşik benzersiz.
- Silme davranışı: Organization/Form silindiğinde alt kayıtlar `onDelete: Cascade`; kullanıcı
  ilişkileri `SetNull`.

## Migration & Seed
- `npm run db:migrate` → `prisma migrate deploy`
- `npm run db:seed` → idempotent (upsert) Türkçe demo veri.
- Demo: `demo@wikiforge.com.tr` / `demo123456` (3 form, mantık kuralı, yanıtlar, denetim kayıtları).
