# Junior Developer Review: MVP-PRD.md

## Perspektive: Junior Software Entwickler (1-2 Jahre Erfahrung)

**Frage:** Fühle ich mich sicher, das >95% Erfolgsziel zu erreichen?

---

## ✅ STARKEN SEITEN (Was mir hilft)

### 1. Sehr detaillierte Code-Beispiele
- ✅ JWT Middleware komplett implementiert (14.1)
- ✅ LLM-Service mit Error Handling (14.2)
- ✅ Einkaufsliste-Algorithmus vollständig (14.5)
- ✅ Validierungs-Funktionen mit Code (14.4, 14.10)
- ✅ TanStack Query Beispiele (14.9)

### 2. Klare Datenbank-Struktur
- ✅ Alle Tabellen mit vollständigem SQL
- ✅ Foreign Keys und Indizes dokumentiert
- ✅ Constraints klar definiert

### 3. Vollständige API-Spezifikationen
- ✅ Alle Endpoints mit Input/Output
- ✅ Error Codes standardisiert
- ✅ HTTP Status Codes definiert

### 4. Gute Prompt-Templates
- ✅ Alle LLM-Prompts vollständig (5.8)
- ✅ TypeScript Interfaces für Inputs
- ✅ Klare Anweisungen für LLM

---

## ⚠️ BEREICHE MIT UNKLARHEITEN (Wo ich Fragen hätte)

### 1. Frontend-Architektur: Unklar welche Library genau

**Problem:** 
- PRD sagt "React 18+ mit TypeScript" ✅
- Aber: "React Native Paper (Mobile) / Material-UI / shadcn/ui (Web)" ❓
- **Frage:** Welche genau? Muss ich entscheiden?

**Was fehlt:**
- Konkrete Entscheidung: Web-App oder Native App?
- Wenn Web: PWA oder normale SPA?
- Konkrete Library-Empfehlung mit Begründung

**Impact:** Mittel - könnte zu falscher Technologie-Wahl führen

---

### 2. Swipe-Gesten: Wie genau implementieren?

**Problem:**
- PRD sagt "Swipe-Gesten unterstützen (Touch-Events)" (Zeile 758)
- Aber: Kein Code-Beispiel, keine Library-Empfehlung

**Was fehlt:**
- Code-Beispiel für Swipe-Detection
- Library-Empfehlung (z.B. `react-swipeable` oder `@use-gesture/react`)
- Oder: Native Touch-Events Beispiel

**Impact:** Mittel - könnte Zeit kosten beim Recherchieren

---

### 3. Virtual Scrolling: Konkrete Library fehlt

**Problem:**
- PRD sagt "Virtual Scrolling für Chat-Messages" (Zeile 607)
- Code-Beispiel verwendet `@tanstack/react-virtual` (14.9)
- Aber: Ist das die finale Entscheidung?

**Was fehlt:**
- Klare Empfehlung: `@tanstack/react-virtual` vs. `react-window`
- Begründung warum

**Impact:** Niedrig - Code-Beispiel vorhanden

---

### 4. Live-Sync: WebSocket vs. Polling unklar

**Problem:**
- PRD sagt "Polling alle 5 Sekunden ODER WebSocket" (Zeile 1029)
- Aber: Welche für MVP? Beide implementieren?

**Was fehlt:**
- Klare Entscheidung für MVP: Polling (einfacher)
- WebSocket als "später" markieren
- Oder: Beide Optionen dokumentieren mit Vor-/Nachteilen

**Impact:** Mittel - könnte zu Over-Engineering führen

---

### 5. LLM-Response-Validierung: Wie genau?

**Problem:**
- PRD hat `validateWeekPlan()` Funktion (Zeile 1137)
- Aber: Funktion ist unvollständig - nur Kommentare
- **Frage:** Wie validiere ich genau gegen Profile?

**Was fehlt:**
- Vollständige Validierungs-Logik:
  ```typescript
  function validateWeekPlan(weekPlan, profiles) {
    // Prüfe: 7 Tage vorhanden?
    if (weekPlan.weekPlan.length !== 7) {
      throw new Error("Week plan must contain exactly 7 days");
    }
    
    // Prüfe: Alle Hard Constraints erfüllt?
    for (const day of weekPlan.weekPlan) {
      // FEHLT: Konkrete Validierung gegen Profile
      // Wie prüfe ich ob Allergien verletzt wurden?
      // Wie prüfe ich ob Alternativen vorhanden sind?
    }
    
    // Prüfe: Struktur korrekt?
    // FEHLT: JSON Schema Validation?
  }
  ```

**Impact:** Hoch - kritische Funktion unvollständig

---

### 6. Recipe Agent: Wann wird er aufgerufen?

**Problem:**
- PRD beschreibt Recipe Agent (5.7.2)
- Aber: Wann genau wird er aufgerufen?
- Wird er automatisch beim Meal Planner aufgerufen?
- Oder separat für jedes Rezept?

**Was fehlt:**
- Klarer Flow:
  ```
  Meal Planner Agent → Generiert Rezepte mit Basis-Info
  → Recipe Agent → Erstellt detaillierte Rezepte
  → Speichern in DB
  ```
- Oder: Meal Planner generiert direkt vollständige Rezepte?

**Impact:** Mittel - könnte zu Verwirrung führen

---

### 7. Chat-Thread für Chefkoch: Automatisch oder manuell?

**Problem:**
- PRD sagt "Automatischer Chat-Thread pro Rezept" (Zeile 803)
- Aber: Wann wird er erstellt? Beim ersten Öffnen? Beim ersten Senden?

**Was fehlt:**
- Klarer Prozess:
  - User öffnet Rezept → Thread wird automatisch erstellt?
  - Oder: Thread wird erst beim ersten Senden erstellt?
- Code-Beispiel für `GET /api/recipes/:id/chat-thread`

**Impact:** Niedrig - Code-Beispiel vorhanden (Zeile 856)

---

### 8. Invitation-Code: Wie funktioniert Beitritt?

**Problem:**
- PRD beschreibt `POST /tenants/invite` (Zeile 2018)
- Aber: Wie funktioniert `POST /auth/join` genau?
- Was passiert wenn Code abgelaufen ist?

**Was fehlt:**
- Vollständiger Flow:
  1. Admin generiert Code → Code wird in DB gespeichert
  2. User gibt Code ein → Code wird validiert
  3. User wird Tenant hinzugefügt
- Error Cases: Code ungültig, Code abgelaufen, Code bereits verwendet

**Impact:** Mittel - wichtiger Flow unklar

---

### 9. E-Mail-Verifizierung: Optional oder Pflicht?

**Problem:**
- PRD sagt "Optional: E-Mail-Verifizierung senden" (Zeile 237)
- Aber: Ist E-Mail-Verifizierung für MVP Pflicht?
- Was passiert wenn User nicht verifiziert?

**Was fehlt:**
- Klare Entscheidung: E-Mail-Verifizierung für MVP?
- Wenn ja: Flow dokumentieren
- Wenn nein: Als "später" markieren

**Impact:** Niedrig - kann später hinzugefügt werden

---

### 10. Error Handling im Frontend: Wie genau?

**Problem:**
- PRD beschreibt Error-Response-Schema (14.3)
- Aber: Wie handle ich Errors im Frontend?
- Toast? Inline? Modal?

**Was fehlt:**
- Frontend Error-Handling-Beispiel:
  ```typescript
  // Wie genau zeige ich Errors?
  try {
    await api.post('/week-plan/generate');
  } catch (error) {
    // Toast? Modal? Inline?
    showError(error.error.message);
  }
  ```

**Impact:** Niedrig - kann mit bestehenden Patterns gelöst werden

---

### 11. Prisma Schema: Vollständiges Schema fehlt

**Problem:**
- PRD hat einzelne CREATE TABLE Statements
- Aber: Kein vollständiges Prisma Schema File
- **Frage:** Wie sieht das komplette `schema.prisma` aus?

**Was fehlt:**
- Vollständiges `prisma/schema.prisma` Beispiel
- Mit allen Relations
- Mit allen Constraints

**Impact:** Mittel - könnte zu Fehlern führen

---

### 12. Rate Limiting: Wie implementieren?

**Problem:**
- PRD beschreibt Rate Limits (z.B. "Max. 3 SMS/Stunde")
- Aber: Wie implementiere ich das genau?
- Redis? In-Memory? Middleware?

**Was fehlt:**
- Code-Beispiel für Rate Limiting Middleware
- Library-Empfehlung (z.B. `express-rate-limit`)
- Redis-Integration Beispiel

**Impact:** Mittel - wichtige Security-Funktion

---

## 🔴 KRITISCHE LÜCKEN (Würden mich stoppen)

### 1. LLM-Response-Validierung unvollständig ⚠️

**Problem:** `validateWeekPlan()` Funktion hat nur Kommentare, keine Implementierung

**Was ich brauche:**
```typescript
function validateWeekPlan(weekPlan: WeekPlan, profiles: Profile[]): void {
  // 1. Struktur prüfen
  if (!weekPlan.weekPlan || weekPlan.weekPlan.length !== 7) {
    throw new Error("Week plan must contain exactly 7 days");
  }
  
  // 2. Hard Constraints prüfen
  for (const day of weekPlan.weekPlan) {
    const mainDish = day.mainDish;
    
    // Prüfe gegen alle Profile
    for (const profile of profiles) {
      // Allergien prüfen
      for (const allergy of profile.allergies) {
        const hasAllergen = mainDish.ingredients.some(ing => 
          ing.name.toLowerCase().includes(allergy.toLowerCase())
        );
        
        if (hasAllergen) {
          // Prüfe ob Alternative vorhanden
          const hasAlternative = day.alternatives.some(alt => 
            alt.user_id === profile.user_id
          );
          
          if (!hasAlternative && profile.health_restrictions) {
            throw new Error(`Hard constraint violated: User ${profile.user_id} has allergy ${allergy} but no alternative provided`);
          }
        }
      }
    }
  }
  
  // 3. JSON Schema Validation (optional)
  // ...
}
```

**Impact:** 🔴 KRITISCH - ohne das kann ich nicht sicherstellen dass Hard Constraints erfüllt sind

---

### 2. Prisma Schema komplett fehlt ⚠️

**Problem:** Nur einzelne CREATE TABLE Statements, kein vollständiges Schema

**Was ich brauche:**
```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Tenant {
  id        String   @id @default(uuid())
  name      String?
  createdAt DateTime @default(now()) @map("created_at")
  
  users        User[]
  weekPlans    WeekPlan[]
  shoppingLists ShoppingList[]
  chatThreads  ChatThread[]
  
  @@map("tenants")
}

model User {
  id              String   @id @default(uuid())
  tenantId        String   @map("tenant_id")
  email           String?  @unique
  passwordHash    String?  @map("password_hash")
  emailVerified   Boolean  @default(false) @map("email_verified")
  phoneNumber     String?  @unique @map("phone_number")
  phoneVerified   Boolean  @default(false) @map("phone_verified")
  displayName     String?  @map("display_name")
  role            String   @default("member")
  authMethod      String   @default("email") @map("auth_method")
  lastLoginAt     DateTime? @map("last_login_at")
  createdAt       DateTime @default(now()) @map("created_at")
  
  tenant          Tenant   @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  profile         UserProfile?
  chatThreads     ChatThread[]
  chatMessages    ChatMessage[]
  
  @@index([tenantId])
  @@index([email])
  @@index([phoneNumber])
  @@map("users")
}

// ... alle anderen Models
```

**Impact:** 🔴 KRITISCH - ohne vollständiges Schema kann ich nicht starten

---

### 3. Rate Limiting Implementation fehlt ⚠️

**Problem:** Rate Limits beschrieben, aber keine Implementierung

**Was ich brauche:**
```typescript
// middleware/rateLimit.ts
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export const smsRateLimit = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:sms:',
  }),
  windowMs: 60 * 60 * 1000, // 1 Stunde
  max: 3, // Max. 3 SMS pro Stunde
  keyGenerator: (req) => req.body.phone_number,
  message: 'Zu viele SMS-Anfragen. Bitte versuchen Sie es später erneut.',
});

export const loginRateLimit = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:login:',
  }),
  windowMs: 60 * 1000, // 1 Minute
  max: 5, // Max. 5 Login-Versuche pro Minute
  keyGenerator: (req) => req.body.email || req.ip,
});
```

**Impact:** 🔴 KRITISCH - Security-Feature fehlt

---

## 📊 GESAMTBEWERTUNG

### Was mir sehr hilft (90% des PRD):
- ✅ Detaillierte Code-Beispiele
- ✅ Vollständige API-Spezifikationen
- ✅ Klare Datenbank-Struktur
- ✅ Gute Prompt-Templates
- ✅ Test-Strategie dokumentiert
- ✅ Environment Setup Guide

### Was mir fehlt (10% des PRD):
- ⚠️ Vollständiges Prisma Schema
- ⚠️ LLM-Response-Validierung komplett
- ⚠️ Rate Limiting Implementation
- ⚠️ Einige Frontend-Entscheidungen (Library-Wahl)

---

## 🎯 FAZIT: Kann ich >95% erreichen?

### Aktuelle Einschätzung: **~85-90%**

**Warum nicht 95%?**

1. **Prisma Schema fehlt komplett** → Muss ich selbst erstellen → Risiko für Fehler
2. **LLM-Validierung unvollständig** → Muss ich selbst implementieren → Risiko für Bugs
3. **Rate Limiting fehlt** → Muss ich recherchieren → Zeitaufwand

**Was würde mich auf >95% bringen:**

1. ✅ Vollständiges Prisma Schema hinzufügen
2. ✅ Komplette `validateWeekPlan()` Funktion
3. ✅ Rate Limiting Middleware Code-Beispiel
4. ✅ Klare Entscheidung: Web-App vs. Native App
5. ✅ Swipe-Gesten Code-Beispiel

---

## 💡 EMPFEHLUNGEN

### Sofort ergänzen (für >95%):
1. **Prisma Schema komplett** (höchste Priorität)
2. **LLM-Validierung komplett** (kritisch für Qualität)
3. **Rate Limiting Code** (Security)

### Nice-to-Have:
4. Swipe-Gesten Beispiel
5. Frontend Library-Empfehlung finalisieren
6. Error-Handling Frontend-Beispiel

---

**Mit diesen Ergänzungen würde ich mich zu >95% sicher fühlen!** 🎯

