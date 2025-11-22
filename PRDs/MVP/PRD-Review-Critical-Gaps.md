# PRD Critical Review: Missing Information for Junior Developers

## Executive Summary
**Status:** PRD ist gut strukturiert, aber es fehlen kritische Implementierungsdetails für eine >95% Erfolgswahrscheinlichkeit ohne Nachbearbeitung.

**Hauptprobleme:**
1. Fehlende technische Implementierungsdetails (Middleware, Error Handling)
2. Unklare Business-Logik (Edge Cases, Datenvalidierung)
3. Fehlende Test-Strategien
4. Unvollständige API-Spezifikationen
5. Fehlende Deployment-Anleitung

---

## 1. KRITISCHE TECHNISCHE LÜCKEN

### 1.1 JWT Authentication & Middleware
**Problem:** Junior Developer weiß nicht, wie JWT genau implementiert wird.

**Fehlt:**
- [ ] **JWT Token-Struktur:** Was ist im Payload? (`{ user_id, tenant_id, role, exp, iat }`)
- [ ] **Middleware-Implementierung:** Wie prüft man Token in jedem Request?
  ```javascript
  // FEHLT: Konkrete Middleware-Implementierung
  function authenticateToken(req, res, next) {
    // Wie genau?
  }
  ```
- [ ] **Tenant-Isolation:** Wie extrahiert man `tenant_id` aus JWT und prüft Zugriff?
- [ ] **Token-Refresh:** Wie funktioniert Refresh-Token-Mechanismus?
- [ ] **Secure Cookie Setup:** Exakte Cookie-Konfiguration (SameSite, Secure, HttpOnly)

**Empfehlung:** Konkrete Code-Beispiele für Express.js/FastAPI hinzufügen.

---

### 1.2 LLM-Integration Details
**Problem:** Zu vage - wie genau ruft man LLM auf und verarbeitet Responses?

**Fehlt:**
- [ ] **API-Key-Management:** Wo speichert man LLM-API-Keys? (Environment Variables)
- [ ] **Error Handling:** Was passiert bei Rate Limits, Timeouts, Invalid Responses?
- [ ] **Retry-Logik:** Wie viele Retries? Exponential Backoff?
- [ ] **Response Parsing:** Wie parst man JSON aus LLM-Response zuverlässig?
  ```javascript
  // FEHLT: Konkrete Parsing-Logik
  function parseLLMResponse(response) {
    // Was wenn JSON invalide ist?
    // Was wenn Struktur nicht passt?
  }
  ```
- [ ] **Token-Limits:** Wie lange können Prompts sein? (Context Window)
- [ ] **Streaming:** Soll LLM-Response gestreamt werden? (für UX)

**Empfehlung:** Konkrete Service-Klasse mit Error Handling hinzufügen.

---

### 1.3 Datenbank-Migrationen
**Problem:** Keine Strategie für Schema-Änderungen.

**Fehlt:**
- [ ] **Migration-Tool:** Welches Tool? (Prisma Migrate, Flyway, etc.)
- [ ] **Seed-Data:** Wie erstellt man Test-Daten?
- [ ] **Rollback-Strategie:** Wie rollt man Migrationen zurück?
- [ ] **Foreign Key Constraints:** Welche CASCADE-Regeln genau?

**Empfehlung:** Migration-Strategie dokumentieren.

---

### 1.4 Error Handling & Response Formats
**Problem:** Keine einheitlichen Error-Response-Formate.

**Fehlt:**
- [ ] **Standard Error Response:**
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "E-Mail-Format ungültig",
      "details": { "field": "email" }
    }
  }
  ```
- [ ] **HTTP Status Codes:** Welche Codes für welche Fehler?
- [ ] **Validation Errors:** Wie strukturiert man Field-Level-Errors?
- [ ] **LLM Errors:** Spezielle Error-Codes für LLM-Fehler?

**Empfehlung:** Error-Response-Schema definieren.

---

## 2. BUSINESS-LOGIK LÜCKEN

### 2.1 Tenant-Management
**Problem:** Unklar, wie Tenant-Erstellung und Beitritt funktionieren.

**Fehlt:**
- [ ] **Invitation-Code-Generierung:** Wie werden Codes generiert? (Format, Länge, Gültigkeit)
- [ ] **Tenant-Erstellung:** Wer ist automatisch Admin beim Erstellen?
- [ ] **User in mehreren Tenants:** Kann ein User in mehreren Tenants sein?
- [ ] **Tenant-Verlassen:** Was passiert mit Daten wenn User Tenant verlässt?
- [ ] **Admin-Rechte:** Was kann Admin genau? (Mitglieder entfernen, Tenant löschen?)

**Empfehlung:** Tenant-Lifecycle dokumentieren.

---

### 2.2 Wochenplan-Logik
**Problem:** Unklar, wie Wochen genau gehandhabt werden.

**Fehlt:**
- [ ] **Week-Start-Date-Validierung:** Was wenn `week_start_date` nicht Montag ist?
- [ ] **Timezone-Handling:** Welche Timezone? (UTC? User-Timezone?)
- [ ] **Mehrere Wochenpläne:** Kann ein Tenant mehrere Wochenpläne gleichzeitig haben?
- [ ] **Plan-Überschreibung:** Was passiert wenn neuer Plan für gleiche Woche generiert wird?
- [ ] **Historische Pläne:** Werden alte Pläne gespeichert oder überschrieben?

**Empfehlung:** Week-Calculation-Logik spezifizieren.

---

### 2.3 Rezept-Management
**Problem:** Unklar, wie Rezepte referenziert und verwaltet werden.

**Fehlt:**
- [ ] **Rezept-Löschung:** Was passiert wenn Rezept gelöscht wird, aber in `planned_meals` referenziert?
- [ ] **Rezept-Duplikate:** Können gleiche Rezepte mehrfach existieren?
- [ ] **Rezept-Bearbeitung:** Kann User Rezepte nachträglich bearbeiten?
- [ ] **Rezept-Sharing:** Können Rezepte zwischen Tenants geteilt werden? (MVP: Nein, aber dokumentieren)

**Empfehlung:** Rezept-Lifecycle dokumentieren.

---

### 2.4 Einkaufsliste-Konsolidierung
**Problem:** Unklar, wie genau Mengen zusammengefasst werden.

**Fehlt:**
- [ ] **Mengen-Konsolidierung:** Wie genau? (2000g → 2kg, aber was bei 1500g?)
- [ ] **Einheiten-Konvertierung:** Wie konvertiert man zwischen Einheiten? (g ↔ kg, ml ↔ l)
- [ ] **Zutaten-Normalisierung:** "Tomaten" vs. "Kirschtomaten" - gleiche Kategorie?
- [ ] **Kategorisierung-Algorithmus:** Konkrete Keyword-Liste für Kategorien?
  ```javascript
  // FEHLT: Konkrete Kategorisierungs-Logik
  const categoryKeywords = {
    vegetables: ['tomate', 'gurke', 'paprika', ...],
    fruits: ['apfel', 'banane', ...],
    // ...
  };
  ```

**Empfehlung:** Konsolidierungs-Algorithmus spezifizieren.

---

## 3. VALIDIERUNGS-LÜCKEN

### 3.1 Input-Validierung
**Problem:** Keine vollständige Liste erlaubter Werte.

**Fehlt:**
- [ ] **Diet Types:** Vollständige Liste: `['omnivore', 'vegetarian', 'vegan', 'pescetarian']`
- [ ] **Allergies:** Vollständige Liste aller erlaubten Allergien
- [ ] **Units:** Erlaubte Einheiten: `['g', 'kg', 'ml', 'l', 'Stück', 'TL', 'EL', ...]`
- [ ] **Difficulty:** Erlaubte Werte: `['easy', 'medium', 'hard']`
- [ ] **Status Values:** Erlaubte Status für `week_plans.status`, `planned_meals.status`

**Empfehlung:** Enum-Listen als Konstanten definieren.

---

### 3.2 JSONB-Struktur-Validierung
**Problem:** JSONB-Felder haben keine Schema-Validierung.

**Fehlt:**
- [ ] **Ingredients JSONB Schema:**
  ```typescript
  interface Ingredient {
    name: string;      // Required, max 255 chars
    amount: string;     // Required, numeric string
    unit: string;       // Required, from allowed units
  }
  ```
- [ ] **Instructions JSONB Schema:**
  ```typescript
  interface Instruction {
    step: number;       // Required, 1-based
    instruction: string; // Required, max 1000 chars
    time_minutes?: number; // Optional
  }
  ```

**Empfehlung:** JSON-Schema-Validierung hinzufügen (z.B. Ajv).

---

## 4. API-SPEZIFIKATIONS-LÜCKEN

### 4.1 Unvollständige Endpoint-Definitionen
**Problem:** Viele Endpoints haben keine vollständigen Specs.

**Fehlt:**
- [ ] **Request Headers:** Welche Header sind erforderlich? (`Content-Type`, `Authorization`)
- [ ] **Query Parameters:** Alle Parameter dokumentieren (z.B. `?week_start=YYYY-MM-DD&include_alternatives=true`)
- [ ] **Response Headers:** Welche Header werden zurückgegeben?
- [ ] **Pagination:** Wie funktioniert Pagination bei Chat-Messages? (`?limit=50&offset=0`)
- [ ] **Filtering:** Kann man nach Tags filtern? (`?tags=pasta,quick`)

**Empfehlung:** OpenAPI/Swagger-Spec erstellen.

---

### 4.2 Fehlende Endpoints
**Problem:** Einige notwendige Endpoints fehlen.

**Fehlt:**
- [ ] `DELETE /api/profiles/me` - Profil löschen
- [ ] `GET /api/tenants/me` - Aktueller Tenant laden
- [ ] `PATCH /api/tenants/me` - Tenant bearbeiten (Admin only)
- [ ] `POST /api/tenants/invite` - Einladungslink generieren (Admin only)
- [ ] `GET /api/week-plan/current` - Aktueller Wochenplan (ohne Datum)
- [ ] `PATCH /api/week-plan/:id` - Wochenplan bearbeiten
- [ ] `DELETE /api/week-plan/:id` - Wochenplan löschen
- [ ] `POST /api/recipes` - Rezept manuell erstellen (optional)

**Empfehlung:** Vollständige Endpoint-Liste erstellen.

---

## 5. FRONTEND-SPEZIFIKATIONS-LÜCKEN

### 5.1 UI-Komponenten-Details
**Problem:** Zu vage Beschreibungen für konkrete Implementierung.

**Fehlt:**
- [ ] **Design System:** Farbpalette, Typography, Spacing-System
- [ ] **Icon Library:** Welche Icons? (Material Icons, Font Awesome, Custom?)
- [ ] **Loading States:** Wie sehen Loading-Indikatoren aus? (Spinner, Skeleton?)
- [ ] **Empty States:** Was wird angezeigt wenn keine Daten vorhanden?
- [ ] **Error States:** Wie sehen Error-Messages aus? (Toast, Inline, Modal?)

**Empfehlung:** Design System oder UI-Kit spezifizieren.

---

### 5.2 Navigation & Routing
**Problem:** Keine Navigation-Struktur definiert.

**Fehlt:**
- [ ] **Route-Struktur:** Welche Routes gibt es?
  ```
  /login
  /register
  /dashboard
  /profile
  /week-plan
  /recipe/:id
  /shopping-list
  /chat/planning
  ```
- [ ] **Protected Routes:** Welche Routes benötigen Auth?
- [ ] **Deep Linking:** Wie funktioniert Deep Linking? (z.B. `/recipe/123`)

**Empfehlung:** Route-Struktur dokumentieren.

---

### 5.3 State Management
**Problem:** Unklar, wie State verwaltet wird.

**Fehlt:**
- [ ] **Global State:** Was ist global? (User, Tenant, Current Week Plan)
- [ ] **Local State:** Was ist lokal? (Form Inputs, UI State)
- [ ] **Cache-Strategie:** Wie werden API-Responses gecacht?
- [ ] **Optimistic Updates:** Sollten Updates optimistisch sein? (z.B. Shopping List Checkbox)

**Empfehlung:** State-Architektur spezifizieren.

---

## 6. TESTING-LÜCKEN

### 6.1 Test-Strategie
**Problem:** Keine konkrete Test-Strategie.

**Fehlt:**
- [ ] **Unit Tests:** Was wird getestet? (Services, Utils, Validators)
- [ ] **Integration Tests:** Welche Flows? (Auth Flow, Week Plan Generation)
- [ ] **E2E Tests:** Welche kritischen User Journeys?
- [ ] **LLM Mocking:** Wie mockt man LLM-Responses?
- [ ] **Test Data:** Welche Test-Daten werden verwendet?

**Empfehlung:** Test-Strategie mit Beispielen dokumentieren.

---

### 6.2 Test-Coverage-Ziele
**Problem:** Keine Coverage-Ziele definiert.

**Fehlt:**
- [ ] **Coverage-Ziel:** 80%? 90%?
- [ ] **Kritische Pfade:** Welche müssen 100% Coverage haben? (Auth, Anonymisierung)

**Empfehlung:** Coverage-Ziele spezifizieren.

---

## 7. DEPLOYMENT-LÜCKEN

### 7.1 Environment Setup
**Problem:** Keine Anleitung für lokale Entwicklung.

**Fehlt:**
- [ ] **Environment Variables:** Vollständige Liste:
  ```
  DATABASE_URL=postgresql://...
  JWT_SECRET=...
  LLM_API_KEY=...
  LLM_PROVIDER=openai|anthropic
  API_BASE_URL=http://localhost:3000
  ```
- [ ] **Docker Setup:** Docker Compose für lokale Entwicklung?
- [ ] **Database Setup:** Wie erstellt man lokale DB?
- [ ] **LLM Setup:** Wie testet man ohne echte LLM-Calls? (Mock Mode?)

**Empfehlung:** Setup-Anleitung mit Docker Compose.

---

### 7.2 Deployment-Prozess
**Problem:** Keine Deployment-Anleitung.

**Fehlt:**
- [ ] **CI/CD Pipeline:** Wie funktioniert Deployment?
- [ ] **Database Migrations:** Wie werden Migrationen im Deployment ausgeführt?
- [ ] **Secrets Management:** Wie werden Secrets verwaltet? (AWS Secrets Manager, Vault?)
- [ ] **Monitoring:** Welche Metriken werden getrackt?
- [ ] **Logging:** Wie werden Logs strukturiert? (Structured Logging?)

**Empfehlung:** Deployment-Guide erstellen.

---

## 8. PROMPT-ENGINEERING-LÜCKEN

### 8.1 LLM-Prompts
**Problem:** Prompts sind zu vage - brauchen mehr Details.

**Fehlt:**
- [ ] **Vollständige Prompt-Templates:** Nicht nur Beispiele, sondern vollständige Templates
- [ ] **Few-Shot Examples:** Beispiel-Inputs und -Outputs für LLM
- [ ] **Prompt-Versionierung:** Wie versioniert man Prompts?
- [ ] **A/B Testing:** Wie testet man verschiedene Prompt-Varianten?

**Empfehlung:** Prompt-Library mit vollständigen Templates.

---

### 8.2 LLM-Response-Validierung
**Problem:** Unklar, wie man LLM-Responses zuverlässig validiert.

**Fehlt:**
- [ ] **JSON Schema Validation:** Schema für erwartete LLM-Responses
- [ ] **Fallback-Strategie:** Was wenn LLM invalides JSON zurückgibt?
- [ ] **Retry mit angepasstem Prompt:** Wie passt man Prompt bei Fehlern an?

**Empfehlung:** Validierungs-Framework spezifizieren.

---

## 9. SECURITY-LÜCKEN

### 9.1 Tenant-Isolation
**Problem:** Unklar, wie Tenant-Isolation garantiert wird.

**Fehlt:**
- [ ] **Middleware für Tenant-Check:** Konkrete Implementierung
  ```javascript
  // FEHLT: Wie genau prüft man tenant_id in jedem Request?
  function checkTenantAccess(req, res, next) {
    const userTenantId = req.user.tenant_id;
    const requestedTenantId = req.params.tenant_id || req.query.tenant_id;
    // Was wenn nicht übereinstimmt?
  }
  ```
- [ ] **SQL Injection Prevention:** Konkrete Beispiele für Parameterized Queries
- [ ] **Row-Level Security:** Sollte PostgreSQL RLS verwendet werden?

**Empfehlung:** Security-Checklist mit Code-Beispielen.

---

### 9.2 Anonymisierung-Verifikation
**Problem:** Wie verifiziert man, dass Anonymisierung korrekt ist?

**Fehlt:**
- [ ] **Automated Tests:** Tests die prüfen, dass keine PII in LLM-Requests ist
- [ ] **Logging:** Wie loggt man LLM-Requests für Audit? (ohne PII!)
- [ ] **Code Review Checklist:** Checklist für Code Reviews

**Empfehlung:** Anonymisierung-Tests spezifizieren.

---

## 10. PERFORMANCE-LÜCKEN

### 10.1 Caching-Strategie
**Problem:** Zu vage Caching-Spezifikation.

**Fehlt:**
- [ ] **Cache-Keys:** Wie strukturiert man Cache-Keys?
- [ ] **TTL:** Wie lange werden Daten gecacht? (Rezepte: 1h, Week Plans: 24h?)
- [ ] **Cache-Invalidation:** Wann wird Cache invalidiert?
- [ ] **Cache-Layer:** Redis? In-Memory?

**Empfehlung:** Caching-Strategie detaillieren.

---

### 10.2 Database-Optimization
**Problem:** Keine Query-Optimierung-Hinweise.

**Fehlt:**
- [ ] **N+1 Query Prevention:** Wie vermeidet man N+1 Queries?
- [ ] **Eager Loading:** Welche Relations sollten eager geladen werden?
- [ ] **Database Indexes:** Vollständige Index-Strategie

**Empfehlung:** Query-Optimierung-Guide.

---

## PRIORISIERTE EMPFEHLUNGEN

### 🔴 KRITISCH (Muss ergänzt werden):
1. **JWT Middleware-Implementierung** mit Code-Beispielen
2. **LLM-Service-Klasse** mit Error Handling
3. **Tenant-Isolation-Middleware** mit konkreter Implementierung
4. **Vollständige Prompt-Templates** für alle LLM-Agenten
5. **Error-Response-Schema** standardisieren
6. **Input-Validierung** mit Enum-Listen
7. **Einkaufsliste-Konsolidierungs-Algorithmus** spezifizieren

### 🟡 WICHTIG (Sollte ergänzt werden):
8. **API-Endpoint-Vollständigkeit** (fehlende Endpoints)
9. **Database-Migration-Strategie**
10. **Test-Strategie** mit Beispielen
11. **Environment-Setup-Anleitung**
12. **Design System** oder UI-Kit-Spezifikation

### 🟢 NICE TO HAVE:
13. **Deployment-Guide**
14. **Monitoring-Strategie**
15. **Performance-Optimierung-Guide**

---

## FAZIT

**Aktuelle Erfolgswahrscheinlichkeit:** ~70-75%

**Mit Ergänzungen:** >95%

**Nächste Schritte:**
1. Kritische Lücken (🔴) sofort ergänzen
2. Wichtige Lücken (🟡) vor Entwicklungsstart ergänzen
3. Nice-to-Have (🟢) während Entwicklung dokumentieren

**Empfehlung:** PRD um 30-40% erweitern mit konkreten Code-Beispielen und Implementierungsdetails.

