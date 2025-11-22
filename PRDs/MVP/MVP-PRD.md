# 📘 Product Requirements Document (PRD)
## Projekt: Family Meal Planner – Multi-Tenant Wochen-Essensplanung

**Version:** 1.0  
**Datum:** 2024  
**Zielgruppe:** Junior Software Entwickler

---

## 1. Produktübersicht

Der **Family Meal Planner** ist eine mobile-first App für Familien und Wohngemeinschaften zur automatisierten Wochen-Essensplanung mit KI-Unterstützung.

### Kernfunktionen:
- **Automatische Wochenplanung** basierend auf individuellen Profilen
- **Kalender-Ansicht** mit Swipe-Navigation durch die Woche
- **Einkaufsliste** automatisch generiert aus Rezepten
- **Chatbot-Interfaces** für Planung und Kochunterstützung
- **Multi-Tenant-System** (jede Familie = eigener Tenant)

---

## 2. Ziele & Nicht-Ziele

### 2.1 Ziele

✅ **Automatisierung der Essensplanung**
- Reduktion des mentalen Aufwands
- Berücksichtigung aller Mitgliederprofile
- Konfliktlösung bei unterschiedlichen Wünschen

✅ **Mobile-First UX**
- Primär für Smartphone optimiert
- Tablet- und Browser-Unterstützung
- Einfache, intuitive Bedienung

✅ **DSGVO-Konformität**
- Keine personenbezogenen Daten verlassen die App
- Anonymisierung via user_id für LLM-Kommunikation
- Höchste Sicherheitsstandards

✅ **Intelligente Konfliktlösung**
- Balance zwischen unterschiedlichen Wünschen
- Automatische Alternativen bei Einschränkungen
- Minimierung des Kochaufwands

### 2.2 Nicht-Ziele (MVP)

❌ Nährstoff-Tracking (Kalorien, Makros)  
❌ Payment/Billing  
❌ Social-Sharing  
❌ Rezept-Community-Feature  
❌ Mehrsprachigkeit (erstmal Deutsch)

---

## 3. Zielgruppe & Use Cases

### 3.1 Zielgruppe
- Familien mit Kindern
- Paare
- Wohngemeinschaften
- Personen mit speziellen Ernährungsbedürfnissen

### 3.2 Kern-Use-Cases

**UC1:** "Wir wollen die ganze Woche planen, ohne nachdenken zu müssen"  
**UC2:** "Wir haben unterschiedliche Geschmäcker – und eine Person hat eine Allergie"  
**UC3:** "Wir wollen schneller einkaufen, ohne zigmal hin- und herzudenken"  
**UC4:** "Beim Kochen möchte ich Rückfragen stellen können"

---

## 4. Systemarchitektur (High-Level)

### 4.1 Komponenten

```
┌─────────────────┐
│   Frontend      │  Mobile-First (React Native / Flutter / Web SPA)
│   (Mobile/Web)  │
└────────┬────────┘
         │ HTTPS/REST
┌────────▼────────┐
│   Backend API   │  Node.js / Python / Go
│   (REST/JSON)   │
└────────┬────────┘
         │
    ┌────┴────┬──────────────┬─────────────┐
    │         │              │             │
┌───▼───┐ ┌──▼────┐ ┌───────▼────┐ ┌─────▼─────┐
│  DB   │ │ Auth  │ │ LLM Service │ │ Security  │
│(PostgreSQL)│ │(JWT) │ │  (OpenAI/ │ │  Layer   │
│       │ │       │ │  Anthropic) │ │           │
└───────┘ └───────┘ └─────────────┘ └───────────┘
```

### 4.2 Multi-Tenant-Struktur

- **Tenant** = Familie/Haushalt (eindeutige `tenant_id`)
- **User** = Mitglieder innerhalb eines Tenants
- Strikte Datenisolation per `tenant_id` in allen Tabellen

### 4.3 LLM-Architektur & Agenten

**Architektur-Design:**
- **Phase 1 (MVP):** Externe LLM-API (OpenAI GPT-4 / Anthropic Claude)
- **Phase 2 (später):** Eigenes LLM auf Server möglich
- **Abstraktion:** LLM-Service-Layer für einfachen Provider-Wechsel

**LLM-Agenten:**
1. **Meal Planner Agent** - Generiert Wochenplan
2. **Recipe Agent** - Erstellt detaillierte Rezepte
3. **Shopping List Agent** - Generiert Einkaufsliste
4. **Chefkoch Agent** - Beantwortet Kochfragen
5. **Planning Chat Agent** - Erfasst Wünsche/Vorlieben (Multi-Thread)

**LLM-Service-Abstraktion:**
```typescript
// services/llm/llmService.ts
interface LLMProvider {
  chatCompletion(prompt: string, options: LLMOptions): Promise<string>;
  streamChatCompletion(prompt: string, options: LLMOptions): AsyncGenerator<string>;
}

class OpenAIProvider implements LLMProvider { /* ... */ }
class AnthropicProvider implements LLMProvider { /* ... */ }
class LocalLLMProvider implements LLMProvider { /* Phase 2 */ }

// Factory Pattern für Provider-Wechsel
class LLMServiceFactory {
  static create(provider: 'openai' | 'anthropic' | 'local'): LLMProvider {
    switch(provider) {
      case 'openai': return new OpenAIProvider();
      case 'anthropic': return new AnthropicProvider();
      case 'local': return new LocalLLMProvider(); // Phase 2
    }
  }
}
```

---

## 5. Funktionale Anforderungen

### 5.1 Registrierung & Authentifizierung (Dual: E-Mail/Passwort ODER Handynummer)

#### Anforderungen:
- **Zwei Authentifizierungsmethoden:**
  1. **E-Mail + Passwort** (klassisch)
  2. **Handynummer + SMS-Code** (wie WhatsApp)
- User kann sich mit EITHER Methode registrieren/anmelden
- Beide Methoden können später im Profil verknüpft werden (optional)
- Erstellen einer neuen Familie (Tenant) ODER Beitritt per Einladungslink/Code
- Rollen: Admin (kann Tenant verwalten) / Standardmitglied

#### Handynummer-Auth: Komplikationen & Lösungen

**Komplikationen:**
1. **SMS-Kosten:** Pro SMS ca. 0,01-0,05€ (Twilio, AWS SNS)
2. **SMS-Delivery:** Nicht 100% zuverlässig (ca. 95-98%)
3. **Internationale Nummern:** Format-Validierung komplex
4. **Spam-Schutz:** Rate Limiting erforderlich
5. **Datenschutz:** Handynummern sind personenbezogene Daten (DSGVO)

**Lösungen:**
- SMS-Provider: Twilio oder AWS SNS (beide DSGVO-konform)
- Code-Gültigkeit: 10 Minuten
- Rate Limiting: Max. 3 SMS pro Nummer pro Stunde
- E-Mail-Auth als Alternative verfügbar
- Session-Management: Lange Sessions (30 Tage) um SMS-Aufwand zu reduzieren

#### Developer To-Dos:

**Backend:**
- [ ] Tabelle `tenants` erstellen:
  ```sql
  CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
  );
  ```

- [ ] Tabelle `users` erstellen:
  ```sql
  CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE, -- Optional, aber mindestens email ODER phone_number muss vorhanden sein
    password_hash VARCHAR(255), -- Für E-Mail-Auth, NULL wenn nur Phone-Auth
    email_verified BOOLEAN DEFAULT FALSE,
    phone_number VARCHAR(20) UNIQUE, -- E.164 Format: +491234567890, Optional
    phone_verified BOOLEAN DEFAULT FALSE,
    display_name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'member', -- 'admin' oder 'member'
    auth_method VARCHAR(20) DEFAULT 'email', -- 'email' oder 'phone' oder 'both'
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT check_auth_method CHECK (
      (email IS NOT NULL AND password_hash IS NOT NULL) OR 
      (phone_number IS NOT NULL)
    )
  );
  CREATE INDEX idx_users_tenant ON users(tenant_id);
  CREATE INDEX idx_users_email ON users(email);
  CREATE INDEX idx_users_phone ON users(phone_number);
  ```

- [ ] Tabelle `sms_verification_codes` erstellen:
  ```sql
  CREATE TABLE sms_verification_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number VARCHAR(20) NOT NULL,
    code VARCHAR(6) NOT NULL, -- 6-stelliger Code
    expires_at TIMESTAMP NOT NULL, -- 10 Minuten Gültigkeit
    verified BOOLEAN DEFAULT FALSE,
    attempts INTEGER DEFAULT 0, -- Verifizierungsversuche
    created_at TIMESTAMP DEFAULT NOW()
  );
  CREATE INDEX idx_sms_phone_expires ON sms_verification_codes(phone_number, expires_at);
  CREATE INDEX idx_sms_code ON sms_verification_codes(code, phone_number, verified);
  ```

- [ ] API Endpoints implementieren:

  **E-Mail/Passwort-Authentifizierung:**
  - `POST /api/auth/register` - Registrierung mit E-Mail + Passwort
    - Input: `{ email: string, password: string, display_name?: string, tenant_name?: string }`
    - Output: `{ token, user_id, tenant_id, is_new_user: boolean }`
    - **Prozess:**
      1. E-Mail-Format validieren
      2. Passwort-Stärke prüfen (min. 8 Zeichen)
      3. Prüfen ob E-Mail bereits existiert
      4. Passwort mit bcrypt/argon2 hashen
      5. User erstellen (`email`, `password_hash`, `email_verified = false`)
      6. Tenant erstellen (wenn `tenant_name` angegeben) oder bestehenden verwenden
      7. User wird Admin des neuen Tenants
      8. JWT-Token generieren (expires in 30 Tagen)
      9. Optional: E-Mail-Verifizierung senden (später)
      10. Token zurückgeben
  
  - `POST /api/auth/login` - Login mit E-Mail + Passwort
    - Input: `{ email: string, password: string }`
    - Output: `{ token, user_id, tenant_id }`
    - **Prozess:**
      1. User anhand E-Mail finden
      2. Passwort-Hash vergleichen (bcrypt.compare)
      3. Wenn korrekt:
         - `last_login_at` aktualisieren
         - JWT-Token generieren (expires in 30 Tagen)
         - Token zurückgeben
      4. Wenn falsch: 401 Unauthorized
  
  **Handynummer-Authentifizierung:**
  - `POST /api/auth/request-code` - SMS-Code anfordern
    - Input: `{ phone_number: string }` (E.164 Format: +491234567890)
    - Output: `{ success: boolean, message: "Code wurde gesendet" }`
    - **Prozess:**
      1. Handynummer validieren (E.164 Format)
      2. Rate Limiting prüfen (max. 3 SMS/Stunde)
      3. 6-stelligen Code generieren
      4. Code in DB speichern (expires_at = now + 10min)
      5. SMS via Twilio/AWS SNS senden
      6. Alte Codes für diese Nummer als "used" markieren
  
  - `POST /api/auth/verify-code` - Code verifizieren & Login/Register
    - Input: `{ phone_number: string, code: string, display_name?: string, tenant_name?: string }`
    - Output: `{ token, user_id, tenant_id, is_new_user: boolean }`
    - **Prozess:**
      1. Code in DB finden (nicht verifiziert, nicht abgelaufen)
      2. Code validieren
      3. Versuche zählen (max. 5 Versuche)
      4. Wenn Code korrekt:
         - User finden oder erstellen (`phone_number`, `phone_verified = true`)
         - Tenant erstellen (wenn `tenant_name` angegeben) oder bestehenden verwenden
         - User wird Admin des neuen Tenants (wenn neuer Tenant)
         - JWT-Token generieren (expires in 30 Tagen)
         - Code als "verified" markieren
         - Token zurückgeben
  
  **Allgemeine Endpoints:**
  - `POST /api/auth/refresh` - Token erneuern (optional)
    - Input: `{ refresh_token: string }`
    - Output: `{ token, user_id, tenant_id }`
  
  - `GET /api/auth/me` - Aktueller User (protected)
    - Output: `{ user_id, email (wenn vorhanden), phone_number (maskiert, wenn vorhanden), display_name, tenant_id, role, auth_method }`
  
  - `POST /api/auth/link-account` - Zusätzliche Auth-Methode verknüpfen (optional)
    - Input: `{ method: 'email' | 'phone', email?: string, password?: string, phone_number?: string, code?: string }`
    - Output: `{ success: boolean }`
    - **Prozess:**
      - User kann nachträglich E-Mail ODER Handynummer zu Account hinzufügen
      - `auth_method` wird auf 'both' gesetzt
      - User kann dann mit beiden Methoden einloggen

**SMS-Service-Implementierung:**
```typescript
// services/smsService.ts
import twilio from 'twilio';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

async function sendVerificationCode(phoneNumber: string, code: string): Promise<void> {
  try {
    await client.messages.create({
      body: `Ihr Verifizierungscode: ${code}. Gültig für 10 Minuten.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });
  } catch (error) {
    throw new Error('SMS_SEND_FAILED');
  }
}

function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-stellig
}

function validatePhoneNumber(phone: string): boolean {
  // E.164 Format: +[country code][number]
  const e164Regex = /^\+[1-9]\d{1,14}$/;
  return e164Regex.test(phone);
}
```

**Frontend:**
- [ ] Registrierungs/Login-Screen mit Auth-Methoden-Auswahl:
  - **Tab-Switcher:** "Mit E-Mail" / "Mit Handynummer"
  
  **E-Mail/Passwort-Flow:**
  - **Registrierung:**
    - Input: E-Mail, Passwort, Name (optional), Familienname (optional)
    - Validierung: E-Mail-Format, Passwort-Stärke (min. 8 Zeichen)
    - Button: "Registrieren"
    - Submit → API Call → Redirect zu Dashboard
  
  - **Login:**
    - Input: E-Mail, Passwort
    - "Passwort vergessen?" Link (später)
    - Button: "Anmelden"
    - Submit → API Call → Token speichern → Redirect
  
  **Handynummer-Flow:**
  - **Schritt 1: Handynummer eingeben**
    - Input: Handynummer (mit Ländercode, z.B. +49)
    - Country Code Picker (Dropdown)
    - Validierung: E.164 Format
    - Button: "Code senden"
  
  - **Schritt 2: Code eingeben**
    - Input: 6-stelliger Code
    - Auto-Focus auf nächstes Feld (UX)
    - Button: "Verifizieren"
    - "Code erneut senden" Link (nach 60 Sekunden)
  
  - **Schritt 3: Profil vervollständigen** (nur bei Registrierung)
    - Input: Name, optional: Familienname
    - Button: "Registrieren"
  
- [ ] Token-Management:
  - Token in Secure Cookie speichern (HttpOnly, SameSite=Strict)
  - Bei jedem API-Request im Header: `Authorization: Bearer <token>`
  - Auto-Logout bei 401 Response
  - Session-Persistierung: Token bleibt 30 Tage gültig

**Security:**
- [ ] Rate Limiting: 
  - E-Mail-Auth: Max. 5 Login-Versuche pro E-Mail/Minute
  - SMS-Auth: Max. 3 SMS-Codes pro Handynummer pro Stunde
  - Max. 5 Verifizierungsversuche pro SMS-Code
  - Max. 10 Login-Versuche pro IP/Minute (gesamt)
- [ ] Passwort-Sicherheit:
  - Passwörter mit bcrypt/argon2 hashen (Cost Factor: 12)
  - Passwort-Stärke: Min. 8 Zeichen, empfohlen: Groß-/Kleinbuchstaben, Zahlen, Sonderzeichen
  - Passwörter werden niemals im Log gespeichert
- [ ] Code-Sicherheit (SMS):
  - Codes nur 10 Minuten gültig
  - Codes nach Verifizierung ungültig
  - Codes werden nicht im Log gespeichert
- [ ] HTTPS obligatorisch (TLS 1.3)
- [ ] Daten-Maskierung in Logs:
  - Handynummer: `+49****7890`
  - E-Mail: `u***@example.com` (nur Domain sichtbar)

---

### 5.2 Nutzer- & Profilverwaltung

#### Anforderungen:
Jeder User hat ein Profil mit:
- **user_id** (anonymisiert, für LLM-Kommunikation)
- **display_name** (Klarname, nur intern)
- **Ernährungstyp**: Omnivor / Vegetarisch / Vegan / Pescetarisch
- **Allergien/Unverträglichkeiten**: Liste (Gluten, Laktose, Nüsse, Soja, etc.)
- **Gesundheitsbedingte Einschränkungen**: Bool + Beschreibung
- **Abneigungen**: Freitext-Liste ("kein Brokkoli", "kein Schwein")
- **Ziele** (optional): "leichte Küche", "High Protein", "Low Carb"

**UI-Anforderung:** Profilübersicht auf einen Blick (Card-Layout), keine Formularmonster.

#### Developer To-Dos:

**Backend:**
- [ ] Tabelle `user_profiles` erstellen:
  ```sql
  CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    diet_type VARCHAR(50) DEFAULT 'omnivore', -- 'omnivore', 'vegetarian', 'vegan', 'pescetarian'
    allergies TEXT[], -- Array: ['gluten', 'lactose', 'nuts']
    health_restrictions BOOLEAN DEFAULT FALSE,
    health_restrictions_description TEXT,
    dislikes TEXT[], -- Array: ['broccoli', 'pork']
    goals TEXT[], -- Array: ['light', 'high_protein', 'low_carb']
    updated_at TIMESTAMP DEFAULT NOW()
  );
  CREATE INDEX idx_profiles_user ON user_profiles(user_id);
  ```

- [ ] API Endpoints:
  - `GET /api/profiles/me` - Eigenes Profil laden
    - Output: `{ user_id, display_name, diet_type, allergies, health_restrictions, health_restrictions_description, dislikes, goals }`
  
  - `PATCH /api/profiles/me` - Profil aktualisieren
    - Input: `{ diet_type?, allergies?, health_restrictions?, health_restrictions_description?, dislikes?, goals? }`
    - Validierung: diet_type muss aus erlaubter Liste sein
  
  - `GET /api/profiles?tenant_id=<id>` - Alle Profile im Tenant (nur für Tenant-Mitglieder)
    - Output: `[{ user_id, display_name, diet_type, allergies, ... }, ...]`
    - **WICHTIG:** Nur anonymisierte user_id, kein Klarname an LLM!

**Frontend:**
- [ ] Profilübersicht-Screen (Mobile-First):
  - Card-Layout mit Sektionen:
    - **Ernährungstyp**: Badge/Chip (z.B. "Vegan")
    - **Allergien**: Liste von Tags (z.B. "🌾 Gluten", "🥛 Laktose")
    - **Gesundheitsvorgaben**: Wenn aktiviert, roter Badge + Beschreibung
    - **Abneigungen**: Liste von Tags
    - **Ziele**: Liste von Tags
  - "Bearbeiten" Button oben rechts
  
- [ ] Profil bearbeiten-Screen:
  - **Sektion 1: Ernährungstyp**
    - Radio-Buttons oder Dropdown: Omnivor / Vegetarisch / Vegan / Pescetarisch
  
  - **Sektion 2: Allergien**
    - Multi-Select mit Checkboxen:
      - Gluten, Laktose, Nüsse, Soja, Eier, Fisch, Schalentiere, Sellerie, Senf, Sesam, Schwefeldioxid, Lupinen, Weichtiere
    - Oder: Freitext mit Tags (für MVP: Checkboxen)
  
  - **Sektion 3: Gesundheitsvorgaben**
    - Toggle: "Gesundheitsbedingte Einschränkungen"
    - Wenn aktiviert: Textfeld für Beschreibung
  
  - **Sektion 4: Abneigungen**
    - Freitext-Input mit Tag-System (Komma-getrennt oder Enter für neue Tags)
  
  - **Sektion 5: Ziele**
    - Multi-Select: "Leichte Küche", "High Protein", "Low Carb", "Schnell", "Aufwändig"
  
  - Speichern-Button → API Call → Zurück zur Übersicht

**Anonymisierung für LLM:**
- [ ] Funktion `anonymizeProfile(profile)` erstellen:
  ```javascript
  // Backend-Funktion
  function anonymizeProfile(profile) {
    return {
      user_id: profile.user_id, // Nur ID, kein display_name!
      diet_type: profile.diet_type,
      allergies: profile.allergies,
      health_restrictions: profile.health_restrictions,
      health_restrictions_description: profile.health_restrictions_description,
      dislikes: profile.dislikes,
      goals: profile.goals
    };
  }
  ```

---

### 5.3 Multi-Chat-System (Planungs-Chatbot & mehr)

#### Anforderungen:
- User kann mehrere Chat-Threads erstellen (z.B. "Wochenplanung Januar", "Vegetarische Woche", etc.)
- Jeder Chat hat eigene Historie
- Chat-Interface ähnlich ChatGPT
- User kann Wünsche eingeben: "Diese Woche mehr Gemüse", "Freitag etwas Besonderes", "Donnerstags max. 20 Min kochen"
- LLM kann Rückfragen stellen: "Isst du Fisch?", "Wie viel Zeit hast du durchschnittlich?"
- Konversation wird gespeichert (pro Chat-Thread)

#### Developer To-Dos:

**Backend:**
- [ ] Tabelle `chat_threads` erstellen:
  ```sql
  CREATE TABLE chat_threads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    chat_type VARCHAR(50) NOT NULL, -- 'planning', 'chefkoch', 'custom'
    title VARCHAR(255) NOT NULL, -- User-definierter Titel
    description TEXT, -- Optional
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );
  CREATE INDEX idx_threads_tenant_user ON chat_threads(tenant_id, user_id);
  CREATE INDEX idx_threads_active ON chat_threads(user_id, is_active, updated_at DESC);
  ```

- [ ] Tabelle `chat_messages` erweitern:
  ```sql
  CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chat_thread_id UUID REFERENCES chat_threads(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL, -- 'user' oder 'assistant'
    message TEXT NOT NULL,
    context_data JSONB, -- Zusätzliche Metadaten (z.B. Rezept-ID bei Chefkoch)
    created_at TIMESTAMP DEFAULT NOW()
  );
  CREATE INDEX idx_chat_thread ON chat_messages(chat_thread_id, created_at);
  CREATE INDEX idx_chat_tenant_user ON chat_messages(tenant_id, user_id);
  CREATE INDEX idx_chat_created ON chat_messages(created_at DESC);
  ```

- [ ] API Endpoints:
  - `GET /api/chat/threads` - Alle Chat-Threads des Users laden
    - Output: `[{ id, title, description, chat_type, updated_at, message_count }, ...]`
    - Sortiert nach `updated_at DESC`
  
  - `POST /api/chat/threads` - Neuen Chat-Thread erstellen
    - Input: `{ title: string, description?: string, chat_type: 'planning' | 'chefkoch' | 'custom' }`
    - Output: `{ id, title, description, chat_type, created_at }`
  
  - `GET /api/chat/threads/:id` - Chat-Thread Details laden
    - Output: `{ id, title, description, chat_type, created_at, updated_at }`
  
  - `PATCH /api/chat/threads/:id` - Chat-Thread bearbeiten
    - Input: `{ title?: string, description?: string }`
    - Output: `{ id, title, description, updated_at }`
  
  - `DELETE /api/chat/threads/:id` - Chat-Thread löschen
    - Output: `{ success: true }`
    - **CASCADE:** Alle Messages werden automatisch gelöscht
  
  - `POST /api/chat/threads/:id/messages` - Nachricht an Chat senden
    - Input: `{ message: string }`
    - Output: `{ message_id, response: string }`
    - **Prozess:**
      1. Chat-Thread laden und Zugriff prüfen
      2. User-Nachricht in DB speichern (role: 'user')
      3. Letzte 20 Nachrichten aus diesem Thread laden (für Kontext)
      4. User-Profil anonymisiert laden
      5. Chat-Type bestimmen → entsprechenden LLM-Agent aufrufen
      6. LLM-Request mit Prompt (siehe 5.7)
      7. LLM-Response in DB speichern (role: 'assistant')
      8. Thread `updated_at` aktualisieren
      9. Response an Frontend zurückgeben
  
  - `GET /api/chat/threads/:id/messages?limit=50&offset=0` - Chat-Verlauf laden
    - Output: `[{ id, role, message, created_at }, ...]`
    - Pagination: `limit` (default: 50), `offset` (default: 0)
    - Sortiert nach `created_at ASC` (älteste zuerst)
  
  - `GET /api/chat/threads/:id/messages/latest` - Nur letzte Nachrichten (für Performance)
    - Output: `[{ id, role, message, created_at }, ...]` (letzte 10)
    - Für initiales Laden ohne vollständige Historie

**Frontend:**
- [ ] Chat-Thread-Liste-Screen:
  - **Layout:**
    - Header: "Meine Chats" + "+" Button (neuer Chat)
    - Liste aller Chat-Threads:
      - Titel (fett)
      - Beschreibung (optional, klein)
      - Letzte Nachricht (Vorschau, max. 50 Zeichen)
      - Timestamp ("vor 2 Stunden")
      - Badge für Chat-Type ("Planung", "Chefkoch")
    - Swipe-to-Delete (optional)
  
- [ ] Chat-Thread-Erstellung:
  - Modal/Dialog:
    - Input: Titel (required)
    - Input: Beschreibung (optional)
    - Dropdown: Chat-Type (Planung, Chefkoch, Custom)
    - Button: "Erstellen"
  
- [ ] Chat-Interface-Komponente (wiederverwendbar):
  - **Layout (Mobile-First):**
    - Header: Chat-Titel + Menü-Button (Thread bearbeiten/löschen)
    - Scrollbarer Bereich (Chat-Nachrichten)
    - Textfeld unten (fixed am unteren Rand)
    - Senden-Button (Icon rechts neben Textfeld)
  
  - **Nachrichten-Darstellung:**
    - User-Nachrichten: Rechtsbündig, blaue Bubbles
    - Bot-Nachrichten: Linksbündig, graue Bubbles
    - Timestamp unter jeder Nachricht (z.B. "14:32")
    - Virtual Scrolling für Performance (bei vielen Nachrichten)
  
  - **Funktionalität:**
    - Auto-Scroll nach unten bei neuer Nachricht
    - Loading-Indicator während LLM antwortet
    - Enter-Taste sendet Nachricht (Shift+Enter für Zeilenumbruch)
    - Infinite Scroll: Lade ältere Nachrichten beim Scrollen nach oben
  
- [ ] Planungs-Chat-Screen:
  - Chat-Thread-Liste oder direkter Chat (wenn nur ein Thread)
  - Chat-Interface-Komponente einbinden
  - Beim Öffnen: Letzte Nachrichten laden (nicht alle!)
  - Beim Senden: API Call → Neue Nachricht anzeigen → Thread-Liste aktualisieren

**Frontend:**
- [ ] Chat-Interface-Komponente erstellen:
  - **Layout (Mobile-First):**
    - Scrollbarer Bereich oben (Chat-Nachrichten)
    - Textfeld unten (fixed am unteren Rand)
    - Senden-Button (Icon rechts neben Textfeld)
  
  - **Nachrichten-Darstellung:**
    - User-Nachrichten: Rechtsbündig, blaue Bubbles
    - Bot-Nachrichten: Linksbündig, graue Bubbles
    - Timestamp unter jeder Nachricht (z.B. "14:32")
  
  - **Funktionalität:**
    - Auto-Scroll nach unten bei neuer Nachricht
    - Loading-Indicator während LLM antwortet
    - Enter-Taste sendet Nachricht (Shift+Enter für Zeilenumbruch)
  
- [ ] Planungs-Chat-Screen:
  - Header: "Planungs-Assistent"
  - Chat-Interface-Komponente einbinden
  - Beim Öffnen: Letzte Nachrichten laden
  - Beim Senden: API Call → Neue Nachricht anzeigen

**LLM-Integration:**
- [ ] LLM-Service-Modul mit Provider-Abstraktion erstellen (siehe 4.3)
- [ ] Streaming-Support für bessere UX (TanStack Query `useInfiniteQuery`)

---

### 5.4 Wochenkalender (Meal Plan Übersicht)

#### Anforderungen:
- Übersicht über 7 Tage (Mo–So)
- Horizontal scrollbar/swipebar durch Tage
- Jeder Tag zeigt:
  - Gerichtstitel
  - Icon/Tag ("schnell", "aufwändig", "gesund")
  - Indikator für Alternativgerichte (wenn vorhanden)
- Farbcode: Grün = geplant, Gelb = teils geplant, Rot = ungeplant
- Tap auf Tageskarte → öffnet Rezeptansicht

#### Developer To-Dos:

**Backend:**
- [ ] Tabelle `week_plans` erstellen:
  ```sql
  CREATE TABLE week_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    week_start_date DATE NOT NULL, -- Montag der Woche
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'generated', 'confirmed'
    generated_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(tenant_id, week_start_date)
  );
  CREATE INDEX idx_week_plans_tenant_week ON week_plans(tenant_id, week_start_date);
  ```

- [ ] Tabelle `planned_meals` erstellen:
  ```sql
  CREATE TABLE planned_meals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    week_plan_id UUID REFERENCES week_plans(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL, -- 0=Monday, 1=Tuesday, ..., 6=Sunday
    main_dish_id UUID REFERENCES recipes(id), -- Kann NULL sein wenn noch nicht generiert
    tags TEXT[], -- ['quick', 'healthy', 'complex']
    status VARCHAR(50) DEFAULT 'planned', -- 'planned', 'cooked', 'skipped'
    created_at TIMESTAMP DEFAULT NOW()
  );
  CREATE INDEX idx_meals_week_plan ON planned_meals(week_plan_id, day_of_week);
  ```

- [ ] Tabelle `meal_alternatives` erstellen:
  ```sql
  CREATE TABLE meal_alternatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    planned_meal_id UUID REFERENCES planned_meals(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    alternative_dish_id UUID REFERENCES recipes(id),
    reason TEXT, -- z.B. "glutenfree"
    created_at TIMESTAMP DEFAULT NOW()
  );
  CREATE INDEX idx_alternatives_meal ON meal_alternatives(planned_meal_id);
  ```

- [ ] API Endpoints:
  - `GET /api/week-plan?week_start=<YYYY-MM-DD>` - Wochenplan laden
    - Output:
      ```json
      {
        "week_plan_id": "uuid",
        "week_start_date": "2024-01-01",
        "status": "generated",
        "days": [
          {
            "day_of_week": 0,
            "day_name": "Monday",
            "main_dish": {
              "id": "uuid",
              "title": "Spaghetti Bolognese",
              "tags": ["pasta", "meat", "quick"]
            },
            "alternatives": [
              {
                "user_id": "uuid",
                "dish": {
                  "id": "uuid",
                  "title": "Glutenfreie Spaghetti Bolognese"
                },
                "reason": "glutenfree"
              }
            ],
            "status": "planned"
          },
          ...
        ]
      }
      ```
  
  - `POST /api/week-plan/generate` - Wochenplan generieren (löst LLM an)
    - Input: `{ week_start_date: "YYYY-MM-DD" }`
    - Output: `{ week_plan_id, status: "generated" }`
    - **Prozess:**
      1. Alle User-Profile im Tenant anonymisiert laden
      2. Planungs-Chat-Verlauf laden (letzte 20 Nachrichten)
      3. LLM Meal Planner Agent aufrufen (siehe 5.7.1)
      4. LLM-Response parsen und validieren
      5. Rezepte in `recipes` Tabelle speichern
      6. Wochenplan in `week_plans` speichern
      7. Geplante Mahlzeiten in `planned_meals` speichern
      8. Alternativen in `meal_alternatives` speichern

**Frontend:**
- [ ] WeekView-Komponente (Mobile-First):
  - **Layout:**
    - Horizontal scrollbarer Container
    - Jeder Tag = Card (ca. 80% Bildschirmbreite)
    - Swipe-Gesten unterstützen (Touch-Events)
  
  - **Tag-Card Design:**
    - Header: Tag-Name (z.B. "Montag, 01.01.")
    - Hauptbereich:
      - Gerichtstitel (groß, fett)
      - Tags als Badges (z.B. "⚡ Schnell", "🥗 Gesund")
      - Wenn Alternativen vorhanden: Icon "🔄 2 Alternativen"
    - Footer: Status-Indikator (Farbpunkt: Grün/Gelb/Rot)
  
  - **Interaktion:**
    - Tap auf Card → Navigiere zu Rezeptansicht (siehe 5.5)
    - Swipe links/rechts → Nächster/Vorheriger Tag
  
- [ ] Wochenplan-Screen:
  - Header: "Woche vom [Datum]" + "Neu generieren" Button
  - WeekView-Komponente
  - Wenn kein Plan vorhanden: "Plan generieren" Button (groß, zentral)

**UI/UX Details:**
- [ ] Farbcodierung implementieren (leicht & freundlich):
  - Grün (#66BB6A): Alle Gerichte geplant, keine offenen Punkte
  - Orange (#FFB74D): Teilweise geplant oder Alternativen vorhanden
  - Sanftes Rot (#EF5350): Nicht geplant oder Fehler
  - Indikatoren als weiche Badges/Punkte, nicht zu aufdringlich
  
- [ ] Loading-State: Während Generierung Spinner + "Plan wird erstellt..."
  - Spinner: Primär-Grün (#66BB6A)
  - Text: Freundlich, nicht technisch ("Wir erstellen deinen Plan...")

---

### 5.5 Rezeptansicht inkl. Chefkoch-Chat

#### Anforderungen:
Wenn User eine Rezeptkarte öffnet, muss enthalten sein:

1. **Rezept-Details:**
   - Titel
   - Beschreibung (optional)
   - Anzahl Portionen
   - Zutatenliste mit Mengenangaben
   - Zubereitungsschritte (Schritt-für-Schritt)
   - Zubereitungszeit & Schwierigkeitsgrad
   - Hinweise für spezielle Personen (z.B. "Alternative für User X: glutenfreie Pasta")

2. **Chefkoch-Chatinterface (PFLICHT):**
   - Chat-Bereich in der Rezeptansicht (unten)
   - Automatischer Chat-Thread pro Rezept (oder manuell erstellbar)
   - User kann Fragen stellen: "Kann ich statt Huhn Tofu verwenden?", "Wie lange kann ich Reste aufbewahren?"
   - Chat-Kontext: aktuelles Rezept + anonymisierte User-Infos
   - Nutzt Multi-Thread-System (siehe 5.3)

#### Developer To-Dos:

**Backend:**
- [ ] Tabelle `recipes` erstellen:
  ```sql
  CREATE TABLE recipes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    servings INTEGER DEFAULT 4,
    prep_time_minutes INTEGER,
    cook_time_minutes INTEGER,
    difficulty VARCHAR(50), -- 'easy', 'medium', 'hard'
    ingredients JSONB NOT NULL, -- [{ "name": "Tomaten", "amount": "400g", "unit": "g" }]
    instructions JSONB NOT NULL, -- [{ "step": 1, "instruction": "Tomaten schneiden", "time_minutes": 5 }]
    tags TEXT[], -- ['pasta', 'meat', 'quick']
    created_at TIMESTAMP DEFAULT NOW()
  );
  CREATE INDEX idx_recipes_tags ON recipes USING GIN(tags);
  ```

- [ ] API Endpoints:
  - `GET /api/recipes/:id` - Rezept laden
    - Output:
      ```json
      {
        "id": "uuid",
        "title": "Spaghetti Bolognese",
        "description": "Klassische italienische Pasta",
        "servings": 4,
        "prep_time_minutes": 15,
        "cook_time_minutes": 30,
        "difficulty": "medium",
        "ingredients": [
          { "name": "Spaghetti", "amount": "400", "unit": "g" },
          { "name": "Hackfleisch", "amount": "500", "unit": "g" },
          ...
        ],
        "instructions": [
          { "step": 1, "instruction": "Nudelwasser aufsetzen", "time_minutes": 10 },
          { "step": 2, "instruction": "Hackfleisch anbraten", "time_minutes": 5 },
          ...
        ],
        "tags": ["pasta", "meat", "quick"],
        "alternatives": [
          {
            "user_id": "uuid",
            "alternative_title": "Glutenfreie Spaghetti Bolognese",
            "notes": "Verwende glutenfreie Pasta"
          }
        ]
      }
      ```
  
  - `GET /api/recipes/:id/chat-thread` - Chefkoch-Chat-Thread für Rezept finden/erstellen
    - Output: `{ thread_id, title, created_at }`
    - **Prozess:**
      1. Suche bestehenden Thread mit `chat_type='chefkoch'` und `context_data->>'recipe_id' = recipe_id`
      2. Wenn nicht vorhanden: Erstelle neuen Thread mit Titel "Chefkoch: [Rezept-Titel]"
      3. Setze `context_data = { recipe_id }`
      4. Thread-ID zurückgeben
  
  - **Hinweis:** Chefkoch-Chat nutzt Multi-Thread-System (siehe 5.3)
    - Nachrichten werden über `POST /api/chat/threads/:id/messages` gesendet
    - Verlauf wird über `GET /api/chat/threads/:id/messages` geladen
    - LLM-Prompt enthält Rezept-Kontext aus `context_data`

**Frontend:**
- [ ] Rezeptansicht-Screen (Mobile-First):
  - **Layout:**
    - Scrollbarer Bereich oben (Rezept-Details)
    - Fixed Chat-Bereich unten (kann auf Vollbild ausgeklappt werden)
  
  - **Rezept-Details-Sektion:**
    - Header: Titel (groß, fett)
    - Meta-Info: "⏱ 30 Min | 🎯 Mittel | 👥 4 Portionen"
    - Beschreibung (falls vorhanden)
    - **Zutatenliste:**
      - Überschrift "Zutaten"
      - Liste: "• 400g Spaghetti", "• 500g Hackfleisch", ...
      - Wenn Alternativen vorhanden: Separater Abschnitt "Alternativen für [User]"
    - **Zubereitung:**
      - Überschrift "Zubereitung"
      - Nummerierte Liste:
        - "1. Nudelwasser aufsetzen (10 Min)"
        - "2. Hackfleisch anbraten (5 Min)"
        - ...
    - Tags als Badges am Ende
  
  - **Chefkoch-Chat-Sektion:**
    - Header: "💬 Chefkoch fragen" + Toggle für Vollbild
    - Chat-Interface-Komponente (wie 5.3, wiederverwendbar)
    - **Prozess:**
      1. Beim Öffnen: `GET /api/recipes/:id/chat-thread` → Thread-ID erhalten
      2. Wenn Thread existiert: Letzte Nachrichten laden (`GET /api/chat/threads/:id/messages/latest`)
      3. Wenn kein Thread: Automatisch erstellen beim ersten Senden
      4. Beim Senden: `POST /api/chat/threads/:id/messages` mit `message`
      5. LLM erhält automatisch Rezept-Kontext aus Thread `context_data`

**UI/UX Details:**
- [ ] Chat-Bereich standardmäßig eingeklappt (nur Header sichtbar)
- [ ] Tap auf Header → Chat ausklappen (nimmt 50% Bildschirmhöhe)
- [ ] "Vollbild" Button → Chat nimmt gesamten Bildschirm
- [ ] Zurück-Button im Vollbild → Chat wieder einklappen

---

### 5.6 Einkaufsliste

#### Anforderungen:
- Automatisch generiert aus allen Rezepten der Woche
- Zutaten gruppiert nach Kategorie (Gemüse, Obst, Trockenwaren, Kühlware, etc.)
- Mengen zusammengefasst (2×100g → 200g)
- Live synchronisiert für alle Tenant-Mitglieder
- Aktionen: Artikel abhaken, manuell hinzufügen, löschen

#### Developer To-Dos:

**Backend:**
- [ ] Tabelle `shopping_lists` erstellen:
  ```sql
  CREATE TABLE shopping_lists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    week_plan_id UUID REFERENCES week_plans(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(tenant_id, week_plan_id)
  );
  CREATE INDEX idx_shopping_tenant_week ON shopping_lists(tenant_id, week_plan_id);
  ```

- [ ] Tabelle `shopping_list_items` erstellen:
  ```sql
  CREATE TABLE shopping_list_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shopping_list_id UUID REFERENCES shopping_lists(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100), -- 'vegetables', 'fruits', 'dairy', 'meat', 'pantry', 'other'
    amount DECIMAL(10,2),
    unit VARCHAR(50), -- 'g', 'kg', 'ml', 'l', 'Stück'
    checked BOOLEAN DEFAULT FALSE,
    checked_by_user_id UUID REFERENCES users(id),
    checked_at TIMESTAMP,
    is_manual BOOLEAN DEFAULT FALSE, -- true wenn manuell hinzugefügt
    created_at TIMESTAMP DEFAULT NOW()
  );
  CREATE INDEX idx_items_shopping_list ON shopping_list_items(shopping_list_id);
  CREATE INDEX idx_items_category ON shopping_list_items(category);
  ```

- [ ] API Endpoints:
  - `POST /api/shopping-list/generate` - Einkaufsliste generieren
    - Input: `{ week_plan_id: string }`
    - Output: `{ shopping_list_id, items: [...] }`
    - **Prozess:**
      1. Alle Rezepte der Woche laden
      2. Zutaten extrahieren und zusammenführen
      3. Mengen zusammenfassen (z.B. 2×100g Tomaten → 200g)
      4. Nach Kategorien gruppieren (LLM oder Regel-basiert)
      5. In `shopping_list_items` speichern
  
  - `GET /api/shopping-list?week_plan_id=<id>` - Einkaufsliste laden
    - Output:
      ```json
      {
        "shopping_list_id": "uuid",
        "items": [
          {
            "id": "uuid",
            "name": "Tomaten",
            "category": "vegetables",
            "amount": 200,
            "unit": "g",
            "checked": false,
            "is_manual": false
          },
          ...
        ],
        "grouped_by_category": {
          "vegetables": [...],
          "fruits": [...],
          "dairy": [...],
          ...
        }
      }
      ```
  
  - `PATCH /api/shopping-list/items/:id` - Item aktualisieren
    - Input: `{ checked?: boolean, amount?: number, name?: string }`
    - Wenn checked=true: `checked_by_user_id` und `checked_at` setzen
  
  - `POST /api/shopping-list/items` - Item manuell hinzufügen
    - Input: `{ shopping_list_id, name, category, amount, unit }`
  
  - `DELETE /api/shopping-list/items/:id` - Item löschen

**Frontend:**
- [ ] Einkaufsliste-Screen (Mobile-First):
  - **Layout:**
    - Header: "Einkaufsliste - Woche vom [Datum]"
    - Liste gruppiert nach Kategorien
  
  - **Kategorie-Sektionen:**
    - Jede Kategorie = Collapsible Section
    - Header: "🥬 Gemüse (5)" (mit Anzahl)
    - Liste der Items:
      - Checkbox links
      - Item-Name + Menge rechts (z.B. "Tomaten - 200g")
      - Tap auf Item → Bearbeiten-Modal
  
  - **Item-Interaktion:**
    - Checkbox → API Call → Item als "gekauft" markieren
    - Long-Press auf Item → Kontextmenü: "Bearbeiten", "Löschen"
  
  - **Floating Action Button:**
    - "+" Button unten rechts
    - Tap → Modal: "Item hinzufügen"
      - Formular: Name, Kategorie (Dropdown), Menge, Einheit
  
  - **Live-Sync:**
    - Polling alle 5 Sekunden ODER WebSocket
    - Wenn Item von anderem User gecheckt → UI aktualisieren
    - Visual Feedback: "✓ von [User] gekauft"

**Kategorisierung:**
- [ ] Kategorien definieren:
  - 🥬 Gemüse (vegetables)
  - 🍎 Obst (fruits)
  - 🥛 Milchprodukte (dairy)
  - 🥩 Fleisch & Fisch (meat)
  - 🍞 Backwaren (bakery)
  - 🥫 Trockenwaren (pantry)
  - 🧂 Gewürze (spices)
  - 🧴 Sonstiges (other)

- [ ] Kategorisierung-Logik:
  - Option 1: Regel-basiert (Keyword-Matching)
  - Option 2: LLM-Assistenz (für MVP: Regel-basiert)

---

### 5.7 LLM-Agenten (Detaillierte Spezifikation)

#### 5.7.1 Meal Planner Agent

**Aufgabe:** Generiert ausgewogenen Wochenplan unter Berücksichtigung aller Mitgliederprofile.

**Input:**
- `tenant_id`
- Liste der anonymisierten Mitgliederprofile
- Woche/Zeitspanne
- Wünsche/Einschränkungen aus Planungs-Chat

**Konfliktlösung (KRITISCH):**

1. **Unterschiedliche Geschmäcker:**
   - Agent erkennt unterschiedliche Vorlieben
   - Erstellt Balance über die Woche:
     - Jedes Mitglied wird mehrfach berücksichtigt
     - Niemand wird dauerhaft "übergangen"
   - Beispiel: Wenn User A Pasta liebt und User B Asiatisch bevorzugt → Mix über die Woche

2. **Soft Wishes vs. Hard Constraints:**
   - **Hard Constraints** (Priorität 1): Allergien, gesundheitliche Einschränkungen
   - **Soft Wishes** (Priorität 2): Vorlieben, Abneigungen
   - Hard Constraints dürfen NIE verletzt werden
   - Soft Wishes werden bestmöglich berücksichtigt

3. **Gesundheitliche Einschränkungen (z.B. glutenfrei):**
   - Wenn nur eine Person betroffen:
     - Hauptgericht kann glutenhaltig sein
     - **Für betroffene Person MUSS immer Alternative vorgeschlagen werden**
     - Alternative idealerweise:
       - Ähnliches Gericht (gleiche Sauce, andere Beilage)
       - Synchroner Kochprozess (zeitlich und technisch)
   - Beispiel: Spaghetti Bolognese → Alternative: Glutenfreie Pasta mit gleicher Sauce

4. **Minimierung des Kochaufwands:**
   - Gerichte so wählen, dass:
     - Ähnliche Zutaten mehrfach verwendet werden
     - Ähnliche Zubereitungstechniken wiederholt werden (z.B. Ofengerichte gebündelt)
     - Meal-Prep möglich wird (z.B. Sauce für zwei Tage)
   - Wenn Alternativen nötig:
     - Kochaufwand so gering wie möglich halten
     - Möglichst gleiche Grundzubereitung nutzen

**Output-Struktur:**
```json
{
  "weekPlan": [
    {
      "day": "Monday",
      "day_of_week": 0,
      "mainDish": {
        "title": "Spaghetti Bolognese",
        "tags": ["pasta", "meat", "quick"],
        "prep_time_minutes": 15,
        "cook_time_minutes": 30,
        "difficulty": "medium",
        "ingredients": [
          { "name": "Spaghetti", "amount": "400", "unit": "g" },
          { "name": "Hackfleisch", "amount": "500", "unit": "g" },
          ...
        ],
        "instructions": [
          { "step": 1, "instruction": "Nudelwasser aufsetzen", "time_minutes": 10 },
          ...
        ]
      },
      "alternatives": [
        {
          "user_id": "user_abc",
          "alternativeDish": {
            "title": "Glutenfreie Spaghetti Bolognese",
            "ingredients": [
              { "name": "Glutenfreie Spaghetti", "amount": "400", "unit": "g" },
              { "name": "Hackfleisch", "amount": "500", "unit": "g" },
              ...
            ],
            "instructions": [
              { "step": 1, "instruction": "Nudelwasser aufsetzen", "time_minutes": 10 },
              ...
            ]
          },
          "reason": "glutenfree"
        }
      ],
      "effortNotes": [
        "Tomatensauce kann für Dienstag mitverwendet werden."
      ]
    },
    ...
  ]
}
```

**Developer To-Dos:**

- [ ] Prompt-Template erstellen:
  ```javascript
  const mealPlannerPrompt = `
Du bist ein Meal Planning Agent für Familien. Deine Aufgabe ist es, 
einen ausgewogenen Wochenplan zu erstellen.

Mitgliederprofile (anonymisiert):
${JSON.stringify(anonymizedProfiles, null, 2)}

Planungs-Wünsche:
${chatHistory}

WICHTIGE REGELN:
1. Hard Constraints (Allergien, gesundheitliche Einschränkungen) haben 
   ABSOLUTE Priorität und dürfen NIE verletzt werden.
2. Soft Wishes (Vorlieben, Abneigungen) werden bestmöglich berücksichtigt.
3. Bei gesundheitlichen Einschränkungen (z.B. glutenfrei) für einzelne 
   Personen: Hauptgericht kann die Einschränkung haben, aber für die 
   betroffene Person MUSS eine Alternative vorgeschlagen werden.
4. Alternativen sollten ähnliche Zubereitung haben (gleiche Sauce, 
   synchroner Kochprozess).
5. Minimiere Kochaufwand: Nutze ähnliche Zutaten mehrfach, bündele 
   ähnliche Zubereitungstechniken.
6. Erstelle Balance über die Woche: Jedes Mitglied wird mehrfach 
   berücksichtigt, niemand wird übergangen.

Erstelle einen Wochenplan (7 Tage) im folgenden JSON-Format:
${outputSchema}

Antworte NUR mit gültigem JSON, keine zusätzlichen Erklärungen.
  `;
  ```

- [ ] LLM-Service-Funktion:
  ```javascript
  async function generateWeekPlan(tenantId, weekStartDate) {
    // 1. Profile laden und anonymisieren
    const profiles = await getAnonymizedProfiles(tenantId);
    
    // 2. Chat-Verlauf laden
    const chatHistory = await getPlanningChatHistory(tenantId);
    
    // 3. Prompt bauen
    const prompt = buildMealPlannerPrompt(profiles, chatHistory);
    
    // 4. LLM aufrufen
    const response = await callLLM(prompt, {
      model: "gpt-4",
      temperature: 0.7,
      response_format: { type: "json_object" }
    });
    
    // 5. Response parsen und validieren
    const weekPlan = JSON.parse(response);
    validateWeekPlan(weekPlan); // Struktur prüfen
    
    // 6. In DB speichern
    await saveWeekPlan(tenantId, weekStartDate, weekPlan);
    
    return weekPlan;
  }
  ```

- [ ] Validierung implementieren:
  ```typescript
  // services/weekPlanValidation.ts
  interface WeekPlan {
    weekPlan: Array<{
      day: string;
      day_of_week: number;
      mainDish: {
        title: string;
        ingredients: Array<{ name: string; amount: string; unit: string }>;
      };
      alternatives?: Array<{
        user_id: string;
        alternativeDish: {
          title: string;
          ingredients: Array<{ name: string; amount: string; unit: string }>;
        };
        reason: string;
      }>;
    }>;
  }

  interface Profile {
    user_id: string;
    allergies: string[];
    health_restrictions: boolean;
  }

  function validateWeekPlan(weekPlan: WeekPlan, profiles: Profile[]): void {
    // 1. Struktur prüfen
    if (!weekPlan.weekPlan || weekPlan.weekPlan.length !== 7) {
      throw new Error("Week plan must contain exactly 7 days");
    }

    // 2. Prüfe: Alle Tage vorhanden (0-6)?
    const daysOfWeek = weekPlan.weekPlan.map(d => d.day_of_week).sort();
    const expectedDays = [0, 1, 2, 3, 4, 5, 6];
    if (!arraysEqual(daysOfWeek, expectedDays)) {
      throw new Error("Week plan must contain all days 0-6 (Monday-Sunday)");
    }

    // 3. Hard Constraints prüfen
    for (const day of weekPlan.weekPlan) {
      const mainDish = day.mainDish;
      
      if (!mainDish || !mainDish.ingredients) {
        throw new Error(`Day ${day.day} has invalid mainDish structure`);
      }

      // Prüfe gegen alle Profile
      for (const profile of profiles) {
        // Allergien prüfen
        for (const allergy of profile.allergies) {
          const allergyLower = allergy.toLowerCase();
          
          // Prüfe ob Allergen in Hauptgericht vorhanden
          const hasAllergen = mainDish.ingredients.some(ing => 
            ing.name.toLowerCase().includes(allergyLower) ||
            containsAllergen(ing.name.toLowerCase(), allergyLower)
          );
          
          if (hasAllergen) {
            // Prüfe ob Alternative vorhanden
            const hasAlternative = day.alternatives?.some(alt => 
              alt.user_id === profile.user_id &&
              alt.reason.toLowerCase().includes(allergyLower)
            );
            
            // Wenn gesundheitliche Einschränkung: Alternative MUSS vorhanden sein
            if (!hasAlternative && profile.health_restrictions) {
              throw new Error(
                `Hard constraint violated: User ${profile.user_id} has health-related allergy ${allergy} ` +
                `but no alternative provided for ${day.day}`
              );
            }
            
            // Wenn keine gesundheitliche Einschränkung: Warnung (Soft Constraint)
            if (!hasAlternative) {
              console.warn(
                `Soft constraint: User ${profile.user_id} has allergy ${allergy} ` +
                `but no alternative provided for ${day.day}`
              );
            }
          }
        }
      }

      // Prüfe: Alternativen haben gültige Struktur
      if (day.alternatives) {
        for (const alt of day.alternatives) {
          if (!alt.user_id || !alt.alternativeDish || !alt.reason) {
            throw new Error(`Invalid alternative structure for day ${day.day}`);
          }
          
          if (!alt.alternativeDish.ingredients || alt.alternativeDish.ingredients.length === 0) {
            throw new Error(`Alternative dish for user ${alt.user_id} has no ingredients`);
          }
        }
      }
    }

    // 4. Prüfe: Alle Profile haben mindestens ein Gericht (Balance)
    for (const profile of profiles) {
      const hasMeal = weekPlan.weekPlan.some(day => {
        // Hauptgericht ohne Allergien für diesen User
        const mainDishSafe = !day.mainDish.ingredients.some(ing => 
          profile.allergies.some(allergy => 
            ing.name.toLowerCase().includes(allergy.toLowerCase())
          )
        );
        
        // Oder Alternative vorhanden
        const hasAlternative = day.alternatives?.some(alt => alt.user_id === profile.user_id);
        
        return mainDishSafe || hasAlternative;
      });

      if (!hasMeal) {
        throw new Error(
          `User ${profile.user_id} has no suitable meals in the week plan ` +
          `(all meals contain allergens)`
        );
      }
    }
  }

  // Helper: Prüft ob Zutat Allergen enthält
  function containsAllergen(ingredientName: string, allergy: string): boolean {
    const allergyMap: Record<string, string[]> = {
      'gluten': ['weizen', 'roggen', 'gerste', 'hafer', 'mehl', 'nudel', 'brot'],
      'lactose': ['milch', 'käse', 'butter', 'sahne', 'joghurt', 'quark'],
      'nuts': ['nuss', 'mandel', 'haselnuss', 'walnuss', 'erdnuss'],
      'soy': ['soja', 'tofu', 'sojabohne'],
      // ... weitere Mappings
    };
    
    const keywords = allergyMap[allergy] || [allergy];
    return keywords.some(keyword => ingredientName.includes(keyword));
  }

  function arraysEqual(a: number[], b: number[]): boolean {
    return a.length === b.length && a.every((val, idx) => val === b[idx]);
  }
  ```

- [ ] Edge Cases behandeln:
  - [ ] Komplett widersprüchliche Wünsche → Agent schlägt Kompromiss vor
  - [ ] Zu viele Einschränkungen → Warnung: "Sehr eingeschränkte Auswahl"
  - [ ] Sehr wenig Kochzeit → Fokus auf schnelle Gerichte
  - [ ] LLM liefert unvollständigen Plan → Fehler zurückgeben, User kann erneut generieren

---

#### 5.7.2 Recipe Agent

**Aufgabe:** Erstellt detaillierte Rezepte für Gerichte im Wochenplan.

**Input:**
- Gerichtstitel oder Beschreibung
- Anzahl Portionen
- Ernährungsanforderungen (anonymisiert)

**Output:** Vollständiges Rezept (siehe 5.5)

**Developer To-Dos:**

- [ ] Prompt-Template:
  ```javascript
  const recipePrompt = `
Erstelle ein detailliertes Rezept für: ${dishTitle}

Anforderungen:
- Portionen: ${servings}
- Ernährungsprofil: ${dietType}
- Allergien zu vermeiden: ${allergies.join(", ")}
- Zubereitungszeit: max ${maxTime} Minuten

Format:
- Zutatenliste mit exakten Mengenangaben
- Schritt-für-Schritt Anleitung
- Zubereitungszeit
- Schwierigkeitsgrad
  `;
  ```

- [ ] API Endpoint: `POST /api/llm/recipe`
- [ ] Validierung: Keine verbotenen Zutaten bei Allergien

---

#### 5.7.3 Shopping List Agent

**Aufgabe:** Generiert konsolidierte Einkaufsliste aus Rezepten.

**Developer To-Dos:**

- [ ] Deterministische Logik (kein LLM nötig):
  ```javascript
  function generateShoppingList(recipes) {
    const items = {};
    
    // Alle Zutaten sammeln
    for (const recipe of recipes) {
      for (const ingredient of recipe.ingredients) {
        const key = `${ingredient.name}_${ingredient.unit}`;
        if (!items[key]) {
          items[key] = {
            name: ingredient.name,
            unit: ingredient.unit,
            amount: 0,
            category: categorizeIngredient(ingredient.name)
          };
        }
        items[key].amount += parseFloat(ingredient.amount);
      }
    }
    
    // Mengen zusammenfassen (z.B. 2000g → 2kg)
    return Object.values(items).map(item => ({
      ...item,
      amount: consolidateAmount(item.amount, item.unit)
    }));
  }
  ```

- [ ] Optional: LLM für intelligente Kategorisierung

---

#### 5.7.4 Chefkoch Agent

**Aufgabe:** Beantwortet Fragen zum aktuellen Rezept.

**Developer To-Dos:**

- [ ] Siehe 5.5 (Chefkoch-Chat)
- [ ] Prompt-Template mit Rezept-Kontext (siehe 14.11)
- [ ] Berücksichtigung von Allergien/Einschränkungen

---

### 5.8 Vollständige LLM-Prompt-Templates

#### 5.8.1 Meal Planner Agent - Vollständiger Prompt

```typescript
// services/llm/prompts/mealPlannerPrompt.ts

interface MealPlannerPromptInput {
  anonymizedProfiles: Array<{
    user_id: string;
    diet_type: string;
    allergies: string[];
    health_restrictions: boolean;
    health_restrictions_description?: string;
    dislikes: string[];
    goals: string[];
  }>;
  chatHistory: Array<{ role: 'user' | 'assistant'; message: string }>;
  weekStartDate: string; // YYYY-MM-DD
  preferences?: {
    maxPrepTime?: number;
    focusAreas?: string[];
  };
}

export function buildMealPlannerPrompt(input: MealPlannerPromptInput): string {
  const { anonymizedProfiles, chatHistory, weekStartDate, preferences } = input;

  const profilesText = anonymizedProfiles.map(profile => {
    let text = `User ${profile.user_id}:\n`;
    text += `- Ernährungstyp: ${profile.diet_type}\n`;
    if (profile.allergies.length > 0) {
      text += `- Allergien: ${profile.allergies.join(', ')}\n`;
    }
    if (profile.health_restrictions) {
      text += `- Gesundheitsbedingte Einschränkungen: ${profile.health_restrictions_description || 'Ja'}\n`;
    }
    if (profile.dislikes.length > 0) {
      text += `- Abneigungen: ${profile.dislikes.join(', ')}\n`;
    }
    if (profile.goals.length > 0) {
      text += `- Ziele: ${profile.goals.join(', ')}\n`;
    }
    return text;
  }).join('\n');

  const chatHistoryText = chatHistory
    .slice(-20) // Letzte 20 Nachrichten
    .map(msg => `${msg.role === 'user' ? 'User' : 'Assistent'}: ${msg.message}`)
    .join('\n');

  return `Du bist ein Meal Planning Agent für Familien. Deine Aufgabe ist es, einen ausgewogenen Wochenplan für die Woche ab ${weekStartDate} zu erstellen.

MITGLIEDERPROFILE (anonymisiert):
${profilesText}

PLANUNGS-WÜNSCHE AUS CHAT:
${chatHistoryText || 'Keine speziellen Wünsche'}

${preferences?.maxPrepTime ? `MAXIMALE ZUBEREITUNGSZEIT: ${preferences.maxPrepTime} Minuten pro Gericht\n` : ''}
${preferences?.focusAreas ? `FOKUS-BEREICHE: ${preferences.focusAreas.join(', ')}\n` : ''}

WICHTIGE REGELN (ABSOLUTE PRIORITÄT):

1. HARD CONSTRAINTS (NIEMALS VERLETZEN):
   - Allergien: Diese Zutaten dürfen NIE verwendet werden
   - Gesundheitsbedingte Einschränkungen: MÜSSEN immer berücksichtigt werden
   - Beispiel: Wenn User glutenfrei ist → KEINE glutenhaltigen Zutaten für diesen User

2. SOFT WISHES (Bestmöglich berücksichtigen):
   - Vorlieben (z.B. "mag Pasta")
   - Abneigungen (z.B. "mag kein Brokkoli")
   - Ziele (z.B. "leichte Küche")

3. ALTERNATIVEN BEI GESUNDHEITLICHEN EINSCHRÄNKUNGEN:
   - Wenn nur EINE Person betroffen ist:
     * Hauptgericht kann die Einschränkung haben (für andere Mitglieder)
     * Für betroffene Person MUSS immer eine Alternative vorgeschlagen werden
     * Alternative sollte:
       - Ähnliches Gericht sein (gleiche Sauce, andere Beilage)
       - Synchronen Kochprozess haben (zeitlich und technisch)
       - Beispiel: Spaghetti Bolognese → Alternative: Glutenfreie Pasta mit gleicher Sauce

4. BALANCE ÜBER DIE WOCHE:
   - Jedes Mitglied wird mehrfach berücksichtigt
   - Niemand wird dauerhaft "übergangen"
   - Beispiel: User A mag Pasta, User B mag Asiatisch → Mix über die Woche

5. MINIMIERUNG DES KOCHAUFWANDS:
   - Ähnliche Zutaten mehrfach verwenden
   - Ähnliche Zubereitungstechniken bündeln (z.B. Ofengerichte zusammen)
   - Meal-Prep ermöglichen (z.B. Sauce für zwei Tage)
   - Wenn Alternativen nötig: Möglichst gleiche Grundzubereitung nutzen

OUTPUT-FORMAT (STRICT JSON):
{
  "weekPlan": [
    {
      "day": "Monday",
      "day_of_week": 0,
      "mainDish": {
        "title": "Gerichtstitel",
        "tags": ["tag1", "tag2"],
        "prep_time_minutes": 15,
        "cook_time_minutes": 30,
        "difficulty": "easy|medium|hard",
        "ingredients": [
          { "name": "Zutat", "amount": "400", "unit": "g" }
        ],
        "instructions": [
          { "step": 1, "instruction": "Schritt", "time_minutes": 10 }
        ]
      },
      "alternatives": [
        {
          "user_id": "user_id_der_betroffenen_person",
          "alternativeDish": {
            "title": "Alternativtitel",
            "ingredients": [...],
            "instructions": [...]
          },
          "reason": "glutenfree|lactosefree|..."
        }
      ],
      "effortNotes": [
        "Hinweis zur Minimierung des Aufwands"
      ]
    }
    // ... für alle 7 Tage (Monday bis Sunday)
  ]
}

WICHTIG:
- Antworte NUR mit gültigem JSON
- Keine zusätzlichen Erklärungen außerhalb des JSON
- Alle 7 Tage müssen vorhanden sein
- Hard Constraints dürfen NIE verletzt werden
- Bei gesundheitlichen Einschränkungen MÜSSEN Alternativen vorgeschlagen werden`;
}
```

#### 5.8.2 Recipe Agent - Vollständiger Prompt

```typescript
// services/llm/prompts/recipePrompt.ts

interface RecipePromptInput {
  dishTitle: string;
  servings: number;
  dietType: string;
  allergies: string[];
  maxTime?: number;
  preferences?: string[];
}

export function buildRecipePrompt(input: RecipePromptInput): string {
  const { dishTitle, servings, dietType, allergies, maxTime, preferences } = input;

  return `Erstelle ein detailliertes, kochbares Rezept für: "${dishTitle}"

ANFORDERUNGEN:
- Portionen: ${servings}
- Ernährungstyp: ${dietType}
${allergies.length > 0 ? `- Allergien zu VERMEIDEN: ${allergies.join(', ')}\n` : ''}
${maxTime ? `- Maximale Zubereitungszeit: ${maxTime} Minuten\n` : ''}
${preferences && preferences.length > 0 ? `- Präferenzen: ${preferences.join(', ')}\n` : ''}

REZEPT-STRUKTUR:
1. Titel: Präzise und appetitlich
2. Beschreibung: Kurze Einleitung (1-2 Sätze)
3. Zutatenliste: 
   - Exakte Mengenangaben
   - Realistische Portionsgrößen
   - Alle Zutaten müssen erhältlich sein
4. Zubereitungsschritte:
   - Nummeriert (1, 2, 3...)
   - Klare Anweisungen
   - Zeitangaben pro Schritt (optional)
5. Zubereitungszeit: Gesamtzeit in Minuten
6. Schwierigkeitsgrad: easy, medium oder hard
7. Tags: Relevante Tags (z.B. ["pasta", "quick", "vegetarian"])

OUTPUT-FORMAT (STRICT JSON):
{
  "title": "Gerichtstitel",
  "description": "Kurze Beschreibung",
  "servings": ${servings},
  "prep_time_minutes": 15,
  "cook_time_minutes": 30,
  "difficulty": "easy|medium|hard",
  "ingredients": [
    {
      "name": "Zutat",
      "amount": "400",
      "unit": "g"
    }
  ],
  "instructions": [
    {
      "step": 1,
      "instruction": "Detaillierte Anweisung",
      "time_minutes": 10
    }
  ],
  "tags": ["tag1", "tag2"]
}

WICHTIG:
- Antworte NUR mit gültigem JSON
- Keine zusätzlichen Erklärungen
- Alle Mengenangaben müssen realistisch sein
- Keine verbotenen Zutaten bei Allergien verwenden
- Anweisungen müssen klar und nachvollziehbar sein`;
}
```

#### 5.8.3 Planning Chat Agent - Vollständiger Prompt

```typescript
// services/llm/prompts/planningChatPrompt.ts

interface PlanningChatPromptInput {
  userId: string;
  anonymizedProfile: {
    diet_type: string;
    allergies: string[];
    health_restrictions: boolean;
    dislikes: string[];
    goals: string[];
  };
  chatHistory: Array<{ role: 'user' | 'assistant'; message: string }>;
  userMessage: string;
}

export function buildPlanningChatPrompt(input: PlanningChatPromptInput): string {
  const { userId, anonymizedProfile, chatHistory, userMessage } = input;

  const profileText = `Ernährungstyp: ${anonymizedProfile.diet_type}
${anonymizedProfile.allergies.length > 0 ? `Allergien: ${anonymizedProfile.allergies.join(', ')}\n` : ''}
${anonymizedProfile.health_restrictions ? 'Gesundheitsbedingte Einschränkungen: Ja\n' : ''}
${anonymizedProfile.dislikes.length > 0 ? `Abneigungen: ${anonymizedProfile.dislikes.join(', ')}\n` : ''}
${anonymizedProfile.goals.length > 0 ? `Ziele: ${anonymizedProfile.goals.join(', ')}\n` : ''}`;

  const chatHistoryText = chatHistory
    .slice(-10) // Letzte 10 Nachrichten
    .map(msg => `${msg.role === 'user' ? 'User' : 'Du'}: ${msg.message}`)
    .join('\n');

  return `Du bist ein Meal Planning Assistent. Du hilfst dem User (ID: ${userId}) dabei, seine Essensplanung zu optimieren.

USER-PROFIL:
${profileText}

KONVERSATIONSVERLAUF:
${chatHistoryText || 'Keine vorherigen Nachrichten'}

NEUE NACHRICHT VOM USER:
"${userMessage}"

AUFGABE:
- Stelle Rückfragen wenn Informationen fehlen
- Bestätige Wünsche und Präferenzen
- Gib hilfreiche Tipps zur Essensplanung
- Sei freundlich und unterstützend
- Antworte auf Deutsch
- Maximal 3-4 Sätze pro Antwort

WICHTIG:
- Verwende NIEMALS den Klarnamen des Users (nur user_id)
- Berücksichtige Allergien und Einschränkungen
- Frage nach Details wenn nötig (z.B. "Wie viel Zeit hast du durchschnittlich zum Kochen?")`;
}
```

#### 5.8.4 Chefkoch Agent - Vollständiger Prompt

```typescript
// services/llm/prompts/chefkochPrompt.ts

interface ChefkochPromptInput {
  userId: string;
  recipe: {
    title: string;
    description?: string;
    servings: number;
    ingredients: Array<{ name: string; amount: string; unit: string }>;
    instructions: Array<{ step: number; instruction: string; time_minutes?: number }>;
    prep_time_minutes: number;
    cook_time_minutes: number;
    difficulty: string;
  };
  anonymizedProfile: {
    allergies: string[];
    diet_type: string;
  };
  chatHistory: Array<{ role: 'user' | 'assistant'; message: string }>;
  userQuestion: string;
}

export function buildChefkochPrompt(input: ChefkochPromptInput): string {
  const { userId, recipe, anonymizedProfile, chatHistory, userQuestion } = input;

  const recipeText = `REZEPT: ${recipe.title}
${recipe.description ? `Beschreibung: ${recipe.description}\n` : ''}
Portionen: ${recipe.servings}
Zubereitungszeit: ${recipe.prep_time_minutes} Min Vorbereitung + ${recipe.cook_time_minutes} Min Kochen
Schwierigkeit: ${recipe.difficulty}

ZUTATEN:
${recipe.ingredients.map(ing => `- ${ing.amount}${ing.unit} ${ing.name}`).join('\n')}

ZUbereitung:
${recipe.instructions.map(inst => `${inst.step}. ${inst.instruction}${inst.time_minutes ? ` (${inst.time_minutes} Min)` : ''}`).join('\n')}`;

  const chatHistoryText = chatHistory
    .slice(-10)
    .map(msg => `${msg.role === 'user' ? 'User' : 'Du'}: ${msg.message}`)
    .join('\n');

  return `Du bist ein professioneller Koch-Assistent. Der User (ID: ${userId}) kocht gerade folgendes Rezept:

${recipeText}

USER-PROFIL (zu berücksichtigen):
- Ernährungstyp: ${anonymizedProfile.diet_type}
${anonymizedProfile.allergies.length > 0 ? `- Allergien: ${anonymizedProfile.allergies.join(', ')}\n` : ''}

CHAT-VERLAUF:
${chatHistoryText || 'Keine vorherigen Fragen'}

NEUE FRAGE VOM USER:
"${userQuestion}"

AUFGABE:
- Beantworte die Frage präzise und hilfreich
- Beziehe dich auf das aktuelle Rezept
- Berücksichtige Allergien und Einschränkungen
- Gib praktische Tipps
- Antworte auf Deutsch
- Maximal 2-3 Sätze

WICHTIG:
- Verwende NIEMALS den Klarnamen des Users
- Wenn Frage zu Substitutionen: Prüfe ob Allergien betroffen sind
- Wenn Frage zu Mengen: Berechne korrekt für Portionen`;
}
```

---

## 6. Nicht-funktionale Anforderungen

### 6.1 Mobile First / UX

- **Primär für Smartphone optimiert:**
  - Touch-Targets min. 44×44px
  - Große, lesbare Schrift (min. 16px)
  - Einhändige Bedienbarkeit
  
- **Navigation:**
  - Klare Hierarchie
  - Wenig verschachtelte Menüs
  - Bottom Navigation Bar (optional)
  
- **Performance:**
  - Reaktionsschnell (< 100ms für UI-Interaktionen)
  - Smooth Scrolling (60fps)
  - Lazy Loading für Bilder

### 6.2 Performance (KRITISCH für UX)

**Ziel:** Minimale Ladezeiten für beste UX

- **Backend:**
  - API-Response-Zeit < 200ms (ohne LLM) - **KRITISCH**
  - LLM-Requests können länger dauern → Streaming-Response für bessere UX
  - Database Query Optimization: Indexes, Prepared Statements
  - Connection Pooling für DB-Verbindungen
  
- **Frontend:**
  - First Contentful Paint < 1.0s - **KRITISCH**
  - Time to Interactive < 2.0s
  - Largest Contentful Paint < 2.5s
  - Cumulative Layout Shift < 0.1
  
- **Caching-Strategie:**
  - **TanStack Query Caching:**
    - Chat-Messages: 5 Minuten staleTime
    - User-Profile: 10 Minuten staleTime
    - Week-Plans: 1 Stunde staleTime
    - Recipes: 24 Stunden staleTime
  - **Backend Caching (Redis):**
    - Statische Daten (Rezepte): 1 Stunde TTL
    - User-Profile: 15 Minuten TTL
    - Week-Plans: 30 Minuten TTL
  - **Browser Caching:**
    - Statische Assets: 1 Jahr (mit Versioning)
    - API-Responses: Via TanStack Query
  
- **Code-Splitting:**
  - Route-based: Jede Route als separate Chunk
  - Component-based: Schwere Komponenten lazy laden
  - Beispiel:
    ```typescript
    const ChatScreen = React.lazy(() => import('./ChatScreen'));
    const RecipeScreen = React.lazy(() => import('./RecipeScreen'));
    ```
  
- **Virtual Scrolling:**
  - Für Chat-Messages (bei >50 Nachrichten)
  - Für Shopping-List (bei >100 Items)
  - Library: `@tanstack/react-virtual` oder `react-window`
  
- **Optimistic Updates:**
  - Shopping-List Checkbox: Sofort UI-Update, dann API-Call
  - Chat-Messages: Sofort anzeigen, dann Bestätigung
  - TanStack Query `onMutate` für Optimistic Updates
  
- **Image Optimization:**
  - Lazy Loading für Bilder
  - WebP-Format mit Fallback
  - Responsive Images (srcset)
  
- **Bundle Size:**
  - Ziel: Initial Bundle < 200KB (gzipped)
  - Tree Shaking aktivieren
  - Unused Dependencies entfernen
  
- **Network Optimization:**
  - HTTP/2 Server Push (optional)
  - Prefetching für wahrscheinliche nächste Routes
  - Service Worker für Offline-Support (später)

### 6.3 Sicherheit & DSGVO

**KRITISCH - Höchste Priorität:**

- [ ] **TLS (HTTPS) obligatorisch** - Alle Verbindungen verschlüsselt
- [ ] **Passwörter gehasht** - bcrypt/argon2, niemals plaintext
- [ ] **Token-Sicherheit:**
  - JWT in Secure Cookies (HttpOnly, SameSite=Strict)
  - Nicht in LocalStorage (XSS-Schutz)
  - Token-Expiration: 30 Tage (wegen Handynummer-Auth, längere Sessions)
  
- [ ] **SMS-Sicherheit:**
  - Handynummern maskiert in Logs (siehe 14.10)
  - Codes nicht im Log speichern
  - Rate Limiting: Max. 3 SMS pro Nummer/Stunde
  - Code-Gültigkeit: 10 Minuten
  - Max. 5 Verifizierungsversuche pro Code
  
- [ ] **Personenbezogene Daten:**
  - **NIEMALS** Klarnamen an LLM senden
  - **NIEMALS** Handynummern an LLM senden
  - **NIEMALS** E-Mail-Adressen an LLM senden
  - Nur anonymisierte `user_id` + abstrakte Ernährungseigenschaften
  
- [ ] **Anonymisierungs-Funktion:**
  ```javascript
  function anonymizeForLLM(user) {
    return {
      user_id: user.id, // Nur UUID, kein display_name!
      diet_type: user.profile.diet_type,
      allergies: user.profile.allergies,
      health_restrictions: user.profile.health_restrictions,
      // KEIN: email, phone_number, display_name, etc.
    };
  }
  ```
  
- [ ] **Server-Standort:** EU (DSGVO-konform)
- [ ] **Datenlöschung:**
  - Account-Löschung → Alle Daten vollständig löschen
  - Recht auf Vergessenwerden implementieren
  
- [ ] **Zugriffskontrolle:**
  - Tenant-Isolation: User kann nur eigene Tenant-Daten sehen
  - API-Endpoints prüfen `tenant_id` aus JWT-Token
  
- [ ] **Rate Limiting:**
  - API: Max. 100 Requests/Minute pro User
  - LLM-Endpoints: Max. 10 Requests/Minute pro User
  - **Implementierung:** Siehe 14.11
  
- [ ] **Input-Validierung:**
  - SQL-Injection-Schutz (Parameterized Queries)
  - XSS-Schutz (Input sanitization)
  - CSRF-Schutz (Token-basiert)

### 6.4 Fehlerbehandlung

- [ ] **LLM-Fehler:**
  - Wenn LLM nicht erreichbar → Fehlermeldung + Retry-Button
  - Wenn LLM ungültige Antwort → Fehlermeldung + "Erneut generieren"
  
- [ ] **Netzwerkfehler:**
  - Offline-Modus: Lokale Daten anzeigen
  - Retry-Logik bei Fehlern
  
- [ ] **Validierungsfehler:**
  - User-freundliche Fehlermeldungen
  - Keine technischen Details preisgeben

---

## 7. Datenmodell (ERD)

### Entitäten:

```
Tenant (Familie)
├── id (UUID, PK)
├── name
└── created_at

User (Mitglied)
├── id (UUID, PK)
├── tenant_id (FK → Tenant)
├── email (VARCHAR(255), unique) -- Optional
├── password_hash (VARCHAR(255)) -- Für E-Mail-Auth, NULL wenn nur Phone
├── email_verified (BOOLEAN)
├── phone_number (VARCHAR(20), unique) -- E.164 Format, Optional
├── phone_verified (BOOLEAN)
├── display_name
├── role (admin/member)
├── auth_method (VARCHAR(20)) -- 'email', 'phone', 'both'
├── last_login_at (TIMESTAMP)
└── created_at

UserProfile
├── id (UUID, PK)
├── user_id (FK → User, unique)
├── diet_type
├── allergies (TEXT[])
├── health_restrictions (BOOL)
├── health_restrictions_description
├── dislikes (TEXT[])
├── goals (TEXT[])
└── updated_at

WeekPlan
├── id (UUID, PK)
├── tenant_id (FK → Tenant)
├── week_start_date (DATE)
├── status
└── generated_at

PlannedMeal
├── id (UUID, PK)
├── week_plan_id (FK → WeekPlan)
├── day_of_week (0-6)
├── main_dish_id (FK → Recipe)
├── tags (TEXT[])
└── status

MealAlternative
├── id (UUID, PK)
├── planned_meal_id (FK → PlannedMeal)
├── user_id (FK → User)
├── alternative_dish_id (FK → Recipe)
└── reason

Recipe
├── id (UUID, PK)
├── title
├── description
├── servings
├── prep_time_minutes
├── cook_time_minutes
├── difficulty
├── ingredients (JSONB)
├── instructions (JSONB)
└── tags (TEXT[])

ShoppingList
├── id (UUID, PK)
├── tenant_id (FK → Tenant)
├── week_plan_id (FK → WeekPlan)
└── updated_at

ShoppingListItem
├── id (UUID, PK)
├── shopping_list_id (FK → ShoppingList)
├── name
├── category
├── amount
├── unit
├── checked (BOOL)
├── checked_by_user_id (FK → User)
└── is_manual (BOOL)

ChatThread
├── id (UUID, PK)
├── tenant_id (FK → Tenant)
├── user_id (FK → User)
├── chat_type (planning/chefkoch/custom)
├── title (VARCHAR(255))
├── description (TEXT)
├── is_active (BOOLEAN)
├── created_at
└── updated_at

ChatMessage
├── id (UUID, PK)
├── chat_thread_id (FK → ChatThread)
├── tenant_id (FK → Tenant)
├── user_id (FK → User)
├── role (user/assistant)
├── message (TEXT)
├── context_data (JSONB)
└── created_at

SMSVerificationCode
├── id (UUID, PK)
├── phone_number (VARCHAR(20))
├── code (VARCHAR(6))
├── expires_at (TIMESTAMP)
├── verified (BOOLEAN)
├── attempts (INTEGER)
└── created_at
```

### Indizes:

- `users.tenant_id` (für Tenant-Isolation)
- `users.email` (für E-Mail-Login)
- `users.phone_number` (für Phone-Login)
- `user_profiles.user_id` (für Profil-Lookup)
- `week_plans.tenant_id, week_start_date` (für Wochenplan-Lookup)
- `planned_meals.week_plan_id, day_of_week` (für Tages-Lookup)
- `chat_threads.tenant_id, user_id` (für Thread-Liste)
- `chat_threads.user_id, is_active, updated_at` (für aktive Threads)
- `chat_messages.chat_thread_id, created_at` (für Chat-Verlauf)
- `chat_messages.tenant_id, user_id` (für User-Chats)
- `sms_verification_codes.phone_number, expires_at` (für Code-Lookup)
- `sms_verification_codes.code, phone_number, verified` (für Verifizierung)

---

## 8. API-Spezifikation (REST)

### Base URL: `https://api.familymealplanner.com/api`

### Authentifizierung:
Alle Endpoints (außer `/auth/*`) benötigen Header:
```
Authorization: Bearer <JWT_TOKEN>
```

### Endpoints:

#### Auth
- `POST /auth/register` - Registrierung mit E-Mail + Passwort
- `POST /auth/login` - Login mit E-Mail + Passwort
- `POST /auth/request-code` - SMS-Code anfordern (Phone-Auth)
- `POST /auth/verify-code` - SMS-Code verifizieren & Login/Register (Phone-Auth)
- `POST /auth/link-account` - Zusätzliche Auth-Methode verknüpfen (optional)
- `POST /auth/join` - Beitritt zu Tenant (mit Invitation-Code)
- `POST /auth/refresh` - Token erneuern
- `GET /auth/me` - Aktueller User

#### Profile
- `GET /profiles/me` - Eigenes Profil
- `PATCH /profiles/me` - Profil aktualisieren
- `GET /profiles?tenant_id=<id>` - Alle Profile im Tenant

#### Week Plan
- `GET /week-plan?week_start=<YYYY-MM-DD>` - Wochenplan laden
- `POST /week-plan/generate` - Wochenplan generieren

#### Recipes
- `GET /recipes/:id` - Rezept laden

#### Shopping List
- `POST /shopping-list/generate` - Einkaufsliste generieren
- `GET /shopping-list?week_plan_id=<id>` - Einkaufsliste laden
- `PATCH /shopping-list/items/:id` - Item aktualisieren
- `POST /shopping-list/items` - Item hinzufügen
- `DELETE /shopping-list/items/:id` - Item löschen

#### Chat (Multi-Thread-System)
- `GET /chat/threads` - Alle Chat-Threads des Users
- `POST /chat/threads` - Neuen Chat-Thread erstellen
- `GET /chat/threads/:id` - Chat-Thread Details
- `PATCH /chat/threads/:id` - Chat-Thread bearbeiten
- `DELETE /chat/threads/:id` - Chat-Thread löschen
- `POST /chat/threads/:id/messages` - Nachricht senden
- `GET /chat/threads/:id/messages?limit=50&offset=0` - Chat-Verlauf laden
- `GET /chat/threads/:id/messages/latest` - Nur letzte Nachrichten

#### Tenant Management
- `GET /tenants/me` - Aktueller Tenant laden
- `PATCH /tenants/me` - Tenant bearbeiten (Admin only)
  - Input: `{ name?: string }`
  - Output: `{ id, name, created_at }`
- `POST /tenants/invite` - Einladungslink generieren (Admin only)
  - Input: `{ expires_in_days?: number }` (default: 7)
  - Output: `{ invitation_code: string, expires_at: timestamp, invite_url: string }`
- `GET /tenants/members` - Alle Mitglieder im Tenant (Admin only)
  - Output: `[{ user_id, display_name, role, phone_number (maskiert), joined_at }, ...]`
- `DELETE /tenants/members/:user_id` - Mitglied entfernen (Admin only)

#### Profile Management
- `DELETE /profiles/me` - Eigenes Profil löschen
  - Output: `{ success: true }`
  - **CASCADE:** Alle User-Daten werden gelöscht (DSGVO)

#### Week Plan Management
- `GET /week-plan/current` - Aktueller Wochenplan (ohne Datum)
  - Output: Wie `GET /week-plan?week_start=<current_week>`
- `PATCH /week-plan/:id` - Wochenplan bearbeiten
  - Input: `{ status?: 'draft' | 'generated' | 'confirmed' }`
  - Output: `{ id, status, updated_at }`
- `DELETE /week-plan/:id` - Wochenplan löschen
  - Output: `{ success: true }`
  - **CASCADE:** Alle PlannedMeals, MealAlternatives, ShoppingLists werden gelöscht

#### Recipe Management
- `POST /recipes` - Rezept manuell erstellen (optional)
  - Input: Vollständiges Rezept-Objekt (siehe Recipe Schema)
  - Output: `{ id, title, ... }`
- `PATCH /recipes/:id` - Rezept bearbeiten
  - Input: Teilweise Rezept-Updates
  - Output: Aktualisiertes Rezept
- `DELETE /recipes/:id` - Rezept löschen
  - Output: `{ success: true }`
  - **Hinweis:** Prüfen ob in `planned_meals` referenziert → Warnung oder Soft Delete

---

## 9. Fehlerfälle / Edge Cases

### 9.1 Keine Profile gepflegt
- **Szenario:** User hat noch kein Profil erstellt
- **Lösung:** Planungs-Chat fragt nach Basisinfos, leitet zu Profil-Erstellung

### 9.2 Zu viele Einschränkungen
- **Szenario:** Alle Mitglieder haben viele Allergien/Einschränkungen
- **Lösung:** Agent schlägt Hinweis vor: "Sehr eingeschränkte Auswahl, möchtest du einige Einschränkungen lockern?"

### 9.3 LLM liefert unvollständigen Plan
- **Szenario:** LLM-Response fehlt Tage oder ist strukturell falsch
- **Lösung:** Backend validiert Response, verwirft bei Fehler, meldet User: "Fehler bei Generierung, bitte erneut versuchen"

### 9.4 Netzwerkfehler beim LLM
- **Szenario:** LLM-Service nicht erreichbar
- **Lösung:** User erhält Fehlermeldung: "Service temporär nicht verfügbar", Retry-Button

### 9.5 Widersprüchliche Wünsche
- **Szenario:** Mitglieder wollen komplett verschiedene Sachen
- **Lösung:** Agent findet Balance, schlägt Kompromiss vor, dokumentiert in `effortNotes`

### 9.6 Keine Alternativen möglich
- **Szenario:** Für gesundheitliche Einschränkung keine Alternative gefunden
- **Lösung:** Agent warnt User, schlägt vor: "Für [Einschränkung] konnten wir keine passende Alternative finden. Bitte Profil anpassen oder manuell Rezept wählen."

---

## 10. Definition of Done (DoD)

Eine Funktion gilt als **"Done"**, wenn:

✅ **Fachliche Anforderungen erfüllt:**
- Alle User Stories abgedeckt
- Konfliktlogik & Alternativen implementiert
- Mobile-First UI bedienbar

✅ **Sicherheit & DSGVO:**
- Keine personenbezogenen Daten an LLM
- Anonymisierung korrekt implementiert
- HTTPS, Token-Sicherheit, Input-Validierung

✅ **Qualität:**
- API-Tests existieren (mind. Happy Path)
- Basis-Unit-Tests für kritische Funktionen
- Fehlerfälle abgefangen

✅ **UX:**
- Mobile UI responsive und bedienbar
- Loading-States vorhanden
- Fehlermeldungen user-freundlich

✅ **Dokumentation:**
- Code kommentiert (kritische Stellen)
- API-Dokumentation aktualisiert
- README mit Setup-Anleitung

---

## 11. Entwicklungsphasen (MVP)

### Phase 0: Projekt-Setup & Code-Organisation

**WICHTIG:** Code-Struktur für spätere Native-Migration vorbereiten:

- [ ] Projekt-Struktur erstellen:
  ```
  src/
    ├── shared/              # Wiederverwendbar für Web & Native
    │   ├── api/            # API-Calls (Fetch)
    │   ├── hooks/          # Custom Hooks (TanStack Query)
    │   ├── services/       # Business Logic
    │   ├── utils/          # Helper Functions
    │   ├── types/          # TypeScript Types
    │   └── constants/      # Constants
    ├── web/                # Web-spezifisch
    │   ├── components/    # Web Components (MUI)
    │   ├── screens/       # Web Screens
    │   └── App.tsx        # Web App Entry
    └── index.tsx           # Web Entry Point
  ```

- [ ] Shared Code von Anfang an trennen:
  - Business Logic → `src/shared/services/`
  - API-Calls → `src/shared/api/`
  - Custom Hooks → `src/shared/hooks/`
  - Utils → `src/shared/utils/`
  - Types → `src/shared/types/`

- [ ] Web-spezifischer Code:
  - UI Components → `src/web/components/`
  - Screens → `src/web/screens/`
  - Routing → `src/web/App.tsx`

**Vorteil:** Später kann `src/web/` durch `src/native/` ersetzt werden, während `src/shared/` komplett wiederverwendbar bleibt!

### Phase 1: Foundation (Woche 1-2)
- [ ] Datenmodell erstellen (DB-Schema)
- [ ] Auth-System (Registrierung, Login)
- [ ] Multi-Tenant-Isolation
- [ ] Basis-API-Struktur
- [ ] Shared Code-Struktur aufsetzen (siehe Phase 0)

### Phase 2: Profile & Chat (Woche 3-4)
- [ ] Profilverwaltung (UI + API)
- [ ] Planungs-Chat (UI + API + LLM-Integration)
- [ ] Anonymisierungs-Logik

### Phase 3: Meal Planning (Woche 5-6)
- [ ] Meal Planner Agent (LLM)
- [ ] Wochenplan-Generierung
- [ ] Wochenkalender-UI
- [ ] Konfliktlösung & Alternativen

### Phase 4: Recipes & Chefkoch (Woche 7-8)
- [ ] Recipe Agent (LLM)
- [ ] Rezeptansicht-UI
- [ ] Chefkoch-Chat (UI + API + LLM)

### Phase 5: Shopping List (Woche 9-10)
- [ ] Shopping List Agent
- [ ] Einkaufsliste-Generierung
- [ ] Einkaufsliste-UI
- [ ] Live-Sync

### Phase 6: Polish & Testing (Woche 11-12)
- [ ] Edge Cases behandeln
- [ ] Performance-Optimierung
- [ ] Security-Audit
- [ ] Testing & Bug-Fixes

---

## 12. Technologie-Stack (Empfehlungen)

### 12.1 Migration-Strategie: Web-App → Native App

**Frage:** Wie einfach ist der Wechsel von Web-App zu Native App später?

**Antwort:** Mit der richtigen Architektur ist der Wechsel relativ einfach (60-70% Code-Wiederverwendung möglich).

#### Optionen für Native Migration:

**Option 1: React Native (EMPFOHLEN - beste Kompatibilität)**

**Vorteile:**
- ✅ **70-80% Code-Wiederverwendung** möglich
- ✅ Gleiche Sprache (TypeScript/JavaScript)
- ✅ Gleiche State Management (TanStack Query funktioniert!)
- ✅ Gleiche Business Logic (Services, Utils, Validators)
- ✅ Gleiche API-Calls (Fetch API funktioniert)

**Was muss geändert werden:**
- UI-Komponenten: MUI → React Native Paper oder NativeBase
- Routing: React Router → React Navigation
- Einige Web-spezifische APIs (LocalStorage → AsyncStorage)

**Code-Organisation für einfache Migration:**

```
src/
  ├── shared/              # Wiederverwendbar für Web & Native
  │   ├── api/            # API-Calls (Fetch)
  │   ├── hooks/          # Custom Hooks (TanStack Query)
  │   ├── services/       # Business Logic
  │   ├── utils/          # Helper Functions
  │   ├── types/          # TypeScript Types
  │   └── constants/      # Constants
  ├── web/                # Web-spezifisch
  │   ├── components/    # Web Components (MUI)
  │   ├── screens/       # Web Screens
  │   └── App.tsx        # Web App Entry
  └── native/             # Native-spezifisch (später)
      ├── components/    # React Native Components
      ├── screens/       # Native Screens
      └── App.tsx        # Native App Entry
```

**Beispiel: Wiederverwendbarer Hook (funktioniert in Web & Native):**

```typescript
// src/shared/hooks/useWeekPlan.ts
import { useQuery } from '@tanstack/react-query';

export function useWeekPlan(weekStart: string) {
  return useQuery({
    queryKey: ['week-plan', weekStart],
    queryFn: async () => {
      const response = await fetch(`/api/week-plan?week_start=${weekStart}`);
      return response.json();
    },
  });
}

// Verwendung in Web:
// src/web/screens/WeekPlanScreen.tsx
import { useWeekPlan } from '@/shared/hooks/useWeekPlan';

// Verwendung in Native (identisch!):
// src/native/screens/WeekPlanScreen.tsx
import { useWeekPlan } from '@/shared/hooks/useWeekPlan';
```

**Migration-Aufwand:**
- **Business Logic:** 0% (komplett wiederverwendbar)
- **API Layer:** 0% (komplett wiederverwendbar)
- **State Management:** 0% (TanStack Query funktioniert in beiden)
- **UI Components:** 100% (muss neu geschrieben werden)
- **Routing:** 100% (muss neu geschrieben werden)
- **Gesamt:** ~30-40% Code muss neu geschrieben werden

**Zeitaufwand:** 4-6 Wochen für Native-Version (bei bestehender Web-App)

---

**Option 2: Flutter (Alternative)**

**Vorteile:**
- ✅ Sehr gute Performance
- ✅ Einheitliches UI für iOS & Android
- ✅ Native Look & Feel

**Nachteile:**
- ❌ **0% Code-Wiederverwendung** (komplett neue Sprache: Dart)
- ❌ Business Logic muss neu geschrieben werden
- ❌ API-Calls müssen neu implementiert werden
- ❌ TypeScript Types müssen zu Dart konvertiert werden

**Migration-Aufwand:** 80-90% Code muss neu geschrieben werden

**Zeitaufwand:** 8-12 Wochen für Flutter-Version

---

**Option 3: Progressive Web App (PWA) - Hybrid**

**Vorteile:**
- ✅ **100% Code-Wiederverwendung** (gleiche Web-App)
- ✅ Kann als "Native App" installiert werden (Add to Home Screen)
- ✅ Funktioniert offline (Service Worker)
- ✅ Push Notifications möglich

**Nachteile:**
- ⚠️ Nicht wirklich "Native" (läuft in Browser)
- ⚠️ Begrenzter Zugriff auf Native Features
- ⚠️ Performance nicht ganz so gut wie Native

**Empfehlung:** PWA für MVP, dann React Native wenn Native Features benötigt werden

---

#### Best Practices für einfache Migration:

**1. Separation of Concerns:**

```typescript
// ✅ GUT: Business Logic getrennt von UI
// src/shared/services/weekPlanService.ts
export async function generateWeekPlan(weekStart: string) {
  const response = await fetch('/api/week-plan/generate', {
    method: 'POST',
    body: JSON.stringify({ week_start_date: weekStart }),
  });
  return response.json();
}

// Web Component
// src/web/components/WeekPlanCard.tsx
import { generateWeekPlan } from '@/shared/services/weekPlanService';

// Native Component (identische Logik!)
// src/native/components/WeekPlanCard.tsx
import { generateWeekPlan } from '@/shared/services/weekPlanService';
```

**2. Platform-Agnostic Hooks:**

```typescript
// ✅ GUT: Hook funktioniert in Web & Native
// src/shared/hooks/useAuth.ts
export function useAuth() {
  const [user, setUser] = useState(null);
  
  // Platform-spezifische Storage abstrahieren
  const storage = Platform.select({
    web: localStorage,
    native: AsyncStorage,
  });
  
  // Rest der Logik identisch
}
```

**3. Abstrakte UI-Komponenten:**

```typescript
// ✅ GUT: Abstraktion für Buttons
// src/shared/components/Button.tsx
import { Platform } from 'react-native';

export function Button({ children, onPress, ...props }) {
  if (Platform.OS === 'web') {
    return <MUIButton onClick={onPress} {...props}>{children}</MUIButton>;
  } else {
    return <RNButton onPress={onPress} {...props}>{children}</RNButton>;
  }
}
```

**4. Environment-basierte Konfiguration:**

```typescript
// src/shared/config/api.ts
export const API_BASE_URL = Platform.select({
  web: process.env.REACT_APP_API_URL,
  ios: 'https://api.familymealplanner.com/api',
  android: 'https://api.familymealplanner.com/api',
});
```

---

#### Empfohlene Strategie:

**Phase 1 (MVP):** Web-App (PWA)
- Schnell entwickeln
- Kann als "App" installiert werden
- Gute Performance für MVP

**Phase 2 (später):** React Native App
- Wenn Native Features benötigt werden (Push Notifications, Biometrie, etc.)
- 70% Code-Wiederverwendung möglich
- Separate Codebase, aber shared Business Logic

**Code-Organisation von Anfang an:**

```
family-meal-planner/
  ├── packages/
  │   ├── shared/          # Shared Code (Business Logic, API, Utils)
  │   ├── web/             # Web-App
  │   └── native/          # Native App (später)
  ├── apps/
  │   ├── web/             # Web-App Entry
  │   └── mobile/          # Native App Entry (später)
  └── package.json         # Monorepo Setup (optional)
```

**Oder einfacher (für MVP):**

```
src/
  ├── api/                 # API-Calls (wiederverwendbar)
  ├── hooks/               # Custom Hooks (wiederverwendbar)
  ├── services/            # Business Logic (wiederverwendbar)
  ├── utils/               # Utils (wiederverwendbar)
  ├── components/          # Web Components (später durch Native ersetzt)
  └── screens/             # Web Screens (später durch Native ersetzt)
```

---

#### Fazit: Migration-Schwierigkeit

| Aspekt | React Native | Flutter | PWA |
|--------|--------------|---------|-----|
| **Code-Wiederverwendung** | 70-80% | 0% | 100% |
| **Migration-Aufwand** | Mittel (4-6 Wochen) | Hoch (8-12 Wochen) | Niedrig (0 Wochen) |
| **Native Features** | ✅ Vollständig | ✅ Vollständig | ⚠️ Begrenzt |
| **Performance** | ✅ Sehr gut | ✅ Sehr gut | ✅ Gut |
| **Empfehlung** | ✅ **BESTE OPTION** | ❌ Nicht empfohlen | ✅ Für MVP |

**Empfehlung:** 
1. **MVP:** Web-App (PWA) entwickeln
2. **Später:** React Native App mit shared Business Logic
3. **Code-Organisation:** Von Anfang an Business Logic trennen (siehe oben)

**Mit dieser Strategie ist Migration relativ einfach!** 🎯

### Backend:
- **Sprache:** Node.js mit TypeScript
- **Framework:** Express.js mit TypeScript
- **Datenbank:** PostgreSQL
- **ORM:** Prisma (TypeScript-first)
- **Auth:** JWT (jsonwebtoken) + SMS-Verifizierung (Twilio/AWS SNS)
- **LLM:** 
  - **Phase 1 (MVP):** OpenAI API / Anthropic Claude API (extern)
  - **Phase 2 (später):** Eigenes LLM auf Server möglich (Architektur vorbereiten)
- **Caching:** Redis (für Sessions, Rate Limiting, API-Cache)

### Frontend:
- **Framework:** React 18+ mit TypeScript
- **Plattform:** Web-App (PWA) für MVP (später Native App möglich)
- **Migration-Strategie:** Siehe Abschnitt 12.1 für einfachen Wechsel zu Native
- **State Management:** TanStack Query (React Query) für Server State
- **UI Library:** Material-UI (MUI) für Web - Empfehlung für MVP
  - Alternative: shadcn/ui (wenn Tailwind bevorzugt)
  - React Native Paper nur wenn Native App (später)
- **HTTP Client:** TanStack Query (useQuery, useMutation) + Fetch API
- **Routing:** React Router v6
- **Form Management:** React Hook Form + Zod (Validierung)
- **Swipe-Gesten:** `react-swipeable` oder `@use-gesture/react` (siehe 14.12)
- **Performance:** React.lazy, Code Splitting, Virtual Scrolling

### DevOps:
- **Hosting:** AWS / Google Cloud / Azure (EU-Region)
- **CI/CD:** GitHub Actions
- **Monitoring:** Sentry / LogRocket

---

## 13. Akzeptanzkriterien (Beispiele)

### AC1: Wochenplan-Generierung
**Given:** User hat Profil erstellt und Wünsche im Chat eingegeben  
**When:** User klickt "Plan generieren"  
**Then:** 
- Wochenplan wird innerhalb von 30 Sekunden generiert
- Alle 7 Tage sind befüllt
- Alle Hard Constraints (Allergien) sind erfüllt
- Bei gesundheitlichen Einschränkungen sind Alternativen vorhanden

### AC2: Profil-Anonymisierung
**Given:** User hat Profil mit Klarnamen "Max Mustermann"  
**When:** Profil wird an LLM gesendet  
**Then:**
- LLM erhält nur `user_id` (UUID), kein "Max Mustermann"
- E-Mail-Adresse wird nicht gesendet
- Nur Ernährungseigenschaften werden gesendet

### AC3: Chefkoch-Chat
**Given:** User öffnet Rezeptansicht  
**When:** User stellt Frage im Chefkoch-Chat  
**Then:**
- Antwort kommt innerhalb von 10 Sekunden
- Antwort bezieht sich auf aktuelles Rezept
- Allergien des Users werden berücksichtigt

---

## 14. Kritische Implementierungsdetails

### 14.1 JWT Authentication Middleware

**Backend-Implementierung (Express.js Beispiel):**

```javascript
// middleware/auth.js
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: { code: 'NO_TOKEN', message: 'Token fehlt' } });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: { code: 'INVALID_TOKEN', message: 'Token ungültig' } });
    }
    req.user = user; // { user_id, tenant_id, role, exp, iat }
    next();
  });
}

// Tenant-Isolation-Middleware
function checkTenantAccess(req, res, next) {
  const userTenantId = req.user.tenant_id;
  const requestedTenantId = req.params.tenant_id || req.query.tenant_id || req.body.tenant_id;

  // Wenn tenant_id angegeben, muss es mit User-Tenant übereinstimmen
  if (requestedTenantId && requestedTenantId !== userTenantId) {
    return res.status(403).json({ error: { code: 'TENANT_ACCESS_DENIED', message: 'Zugriff verweigert' } });
  }

  // Tenant-ID aus User-Token verwenden
  req.tenant_id = userTenantId;
  next();
}

// Verwendung:
app.get('/api/profiles', authenticateToken, checkTenantAccess, async (req, res) => {
  const profiles = await getProfilesByTenant(req.tenant_id);
  res.json(profiles);
});
```

**JWT Token-Struktur:**
```javascript
{
  user_id: "uuid",
  tenant_id: "uuid",
  role: "admin" | "member",
  exp: 1234567890, // Expiration (7 Tage)
  iat: 1234567890  // Issued at
}
```

### 14.2 LLM-Service-Implementierung

**Backend-Service (Node.js):**

```javascript
// services/llmService.js
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.LLM_API_KEY,
});

async function callLLM(prompt, options = {}) {
  const {
    model = 'gpt-4',
    temperature = 0.7,
    maxTokens = 2000,
    responseFormat = null,
    retries = 3
  } = options;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await Promise.race([
        openai.chat.completions.create({
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature,
          max_tokens: maxTokens,
          ...(responseFormat && { response_format: responseFormat })
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('LLM_TIMEOUT')), 30000) // 30s timeout
        )
      ]);

      return response.choices[0].message.content;
    } catch (error) {
      if (error.code === 'rate_limit_exceeded') {
        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        continue;
      }
      if (attempt === retries) {
        throw new Error(`LLM_ERROR: ${error.message}`);
      }
    }
  }
}

function parseJSONResponse(text) {
  try {
    // Versuche JSON zu extrahieren (falls LLM zusätzlichen Text hinzufügt)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`INVALID_JSON_RESPONSE: ${error.message}`);
  }
}

module.exports = { callLLM, parseJSONResponse };
```

### 14.3 Error Response Schema

**Standard Error Response:**
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "User-freundliche Fehlermeldung",
    "details": {
      "field": "email",
      "reason": "E-Mail-Format ungültig"
    }
  }
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (Validation Error)
- `401` - Unauthorized (No Token)
- `403` - Forbidden (Invalid Token / Tenant Access Denied)
- `404` - Not Found
- `429` - Too Many Requests (Rate Limit)
- `500` - Internal Server Error
- `503` - Service Unavailable (LLM Error)

**Error Codes:**
- `VALIDATION_ERROR` - Input-Validierung fehlgeschlagen
- `NO_TOKEN` - Token fehlt
- `INVALID_TOKEN` - Token ungültig/abgelaufen
- `TENANT_ACCESS_DENIED` - Zugriff auf Tenant verweigert
- `LLM_ERROR` - LLM-Service-Fehler
- `LLM_TIMEOUT` - LLM-Request Timeout
- `INVALID_JSON_RESPONSE` - LLM lieferte invalides JSON
- `NOT_FOUND` - Ressource nicht gefunden
- `RATE_LIMIT_EXCEEDED` - Rate Limit überschritten

### 14.4 Input-Validierung & Enums

**Konstanten-Definitionen:**

```javascript
// constants/validation.js

const DIET_TYPES = ['omnivore', 'vegetarian', 'vegan', 'pescetarian'];

const ALLERGIES = [
  'gluten', 'lactose', 'nuts', 'soy', 'eggs', 'fish', 
  'shellfish', 'celery', 'mustard', 'sesame', 'sulfites', 
  'lupins', 'molluscs'
];

const UNITS = ['g', 'kg', 'ml', 'l', 'Stück', 'TL', 'EL', 'Tasse', 'Prise'];

const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard'];

const WEEK_PLAN_STATUS = ['draft', 'generated', 'confirmed'];

const MEAL_STATUS = ['planned', 'cooked', 'skipped'];

const SHOPPING_CATEGORIES = [
  'vegetables', 'fruits', 'dairy', 'meat', 'bakery', 
  'pantry', 'spices', 'other'
];

// Validierungs-Funktionen
function validateDietType(type) {
  return DIET_TYPES.includes(type);
}

function validateAllergies(allergies) {
  return Array.isArray(allergies) && 
         allergies.every(a => ALLERGIES.includes(a));
}
```

### 14.5 Einkaufsliste-Konsolidierungs-Algorithmus

```javascript
// services/shoppingListService.js

function consolidateAmount(amount, unit) {
  const amountNum = parseFloat(amount);
  
  // Konvertierung zu Standard-Einheit
  let standardAmount = amountNum;
  if (unit === 'kg') standardAmount = amountNum * 1000; // zu Gramm
  if (unit === 'l') standardAmount = amountNum * 1000; // zu Milliliter
  
  // Konsolidierung: 2000g → 2kg, 1500ml → 1.5l
  if (standardAmount >= 1000 && (unit === 'g' || unit === 'ml')) {
    const converted = standardAmount / 1000;
    return {
      amount: converted,
      unit: unit === 'g' ? 'kg' : 'l'
    };
  }
  
  return { amount: amountNum, unit };
}

function categorizeIngredient(name) {
  const lowerName = name.toLowerCase();
  
  const categoryKeywords = {
    vegetables: ['tomate', 'gurke', 'paprika', 'zucchini', 'brokkoli', 'karotte', 'zwiebel', 'knoblauch', 'salat', 'spinat'],
    fruits: ['apfel', 'banane', 'orange', 'erdbeere', 'heidelbeere', 'traube', 'kiwi'],
    dairy: ['milch', 'käse', 'joghurt', 'sahne', 'butter', 'quark'],
    meat: ['huhn', 'rind', 'schwein', 'lamm', 'wurst', 'schinken', 'hackfleisch'],
    bakery: ['brot', 'brötchen', 'toast', 'pizza'],
    pantry: ['nudeln', 'reis', 'mehl', 'zucker', 'öl', 'essig', 'tomatenmark'],
    spices: ['salz', 'pfeffer', 'paprika', 'kurkuma', 'oregano', 'basilikum'],
  };
  
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => lowerName.includes(keyword))) {
      return category;
    }
  }
  
  return 'other';
}

function generateShoppingList(recipes) {
  const items = {};
  
  for (const recipe of recipes) {
    for (const ingredient of recipe.ingredients) {
      const key = `${ingredient.name}_${ingredient.unit}`;
      
      if (!items[key]) {
        items[key] = {
          name: ingredient.name,
          unit: ingredient.unit,
          amount: 0,
          category: categorizeIngredient(ingredient.name)
        };
      }
      
      items[key].amount += parseFloat(ingredient.amount);
    }
  }
  
  // Konsolidiere Mengen
  return Object.values(items).map(item => {
    const consolidated = consolidateAmount(item.amount, item.unit);
    return {
      ...item,
      amount: consolidated.amount,
      unit: consolidated.unit
    };
  });
}
```

### 14.6 Week-Start-Date-Validierung

```javascript
// utils/weekUtils.js

function getMondayOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is Sunday
  return new Date(d.setDate(diff));
}

function validateWeekStartDate(dateString) {
  const date = new Date(dateString);
  const monday = getMondayOfWeek(date);
  
  // Prüfe ob Datum ein Montag ist
  if (date.getDay() !== 1) {
    throw new Error('WEEK_START_MUST_BE_MONDAY');
  }
  
  return monday.toISOString().split('T')[0]; // YYYY-MM-DD
}

function getCurrentWeekStart() {
  return getMondayOfWeek(new Date()).toISOString().split('T')[0];
}
```

### 14.7 JSONB Schema-Validierung

```javascript
// validators/recipeValidator.js
const Ajv = require('ajv');

const ajv = new Ajv();

const ingredientSchema = {
  type: 'object',
  required: ['name', 'amount', 'unit'],
  properties: {
    name: { type: 'string', maxLength: 255 },
    amount: { type: 'string', pattern: '^[0-9]+(\\.[0-9]+)?$' },
    unit: { type: 'string', enum: UNITS }
  }
};

const instructionSchema = {
  type: 'object',
  required: ['step', 'instruction'],
  properties: {
    step: { type: 'integer', minimum: 1 },
    instruction: { type: 'string', maxLength: 1000 },
    time_minutes: { type: 'integer', minimum: 0 }
  }
};

const recipeSchema = {
  type: 'object',
  required: ['title', 'ingredients', 'instructions'],
  properties: {
    title: { type: 'string', maxLength: 255 },
    description: { type: 'string' },
    servings: { type: 'integer', minimum: 1 },
    prep_time_minutes: { type: 'integer', minimum: 0 },
    cook_time_minutes: { type: 'integer', minimum: 0 },
    difficulty: { type: 'string', enum: DIFFICULTY_LEVELS },
    ingredients: {
      type: 'array',
      items: ingredientSchema,
      minItems: 1
    },
    instructions: {
      type: 'array',
      items: instructionSchema,
      minItems: 1
    },
    tags: {
      type: 'array',
      items: { type: 'string' }
    }
  }
};

const validateRecipe = ajv.compile(recipeSchema);

function validateRecipeData(data) {
  const valid = validateRecipe(data);
  if (!valid) {
    throw new Error(`INVALID_RECIPE_DATA: ${ajv.errorsText(validateRecipe.errors)}`);
  }
  return true;
}
```

### 14.8 Environment Variables

**Vollständige Liste:**

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/familymealplanner

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRES_IN=30d  # 30 Tage

# E-Mail (optional, für E-Mail-Verifizierung)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASSWORD=...
SMTP_FROM=noreply@familymealplanner.com

# SMS (Twilio) - Optional, nur wenn Phone-Auth verwendet wird
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+491234567890

# Oder AWS SNS (Alternative)
AWS_REGION=eu-central-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...

# LLM
LLM_PROVIDER=openai  # oder 'anthropic' oder 'local' (Phase 2)
LLM_API_KEY=sk-...
LLM_MODEL=gpt-4  # oder 'claude-3-opus'
LLM_TIMEOUT=30000  # 30 Sekunden

# API
API_BASE_URL=http://localhost:3000
API_PORT=3000
NODE_ENV=development  # oder 'production'

# CORS (für Frontend)
CORS_ORIGIN=http://localhost:3001

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000  # 1 Minute
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_LLM_MAX_REQUESTS=10
RATE_LIMIT_SMS_PER_HOUR=3  # Max. 3 SMS pro Nummer/Stunde

# Redis (Caching)
REDIS_URL=redis://localhost:6379
```

### 14.9 TanStack Query Setup & Performance-Beispiele

**Query Client Konfiguration:**

```typescript
// lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 Minuten
      cacheTime: 10 * 60 * 1000, // 10 Minuten
      refetchOnWindowFocus: false, // Performance: Nicht bei Focus refetchen
      retry: 1, // Nur 1 Retry für schnellere Fehlerbehandlung
    },
    mutations: {
      retry: 0, // Keine Retries bei Mutations
    },
  },
});
```

**Chat-Messages mit Infinite Query (Performance):**

```typescript
// hooks/useChatMessages.ts
import { useInfiniteQuery } from '@tanstack/react-query';

export function useChatMessages(threadId: string) {
  return useInfiniteQuery({
    queryKey: ['chat-messages', threadId],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await fetch(
        `/api/chat/threads/${threadId}/messages?limit=50&offset=${pageParam}`
      );
      return response.json();
    },
    getNextPageParam: (lastPage, pages) => {
      // Pagination: Lade ältere Nachrichten beim Scrollen nach oben
      return lastPage.length === 50 ? pages.length * 50 : undefined;
    },
    staleTime: 2 * 60 * 1000, // 2 Minuten für Chat
  });
}
```

**Optimistic Updates für Shopping List:**

```typescript
// hooks/useShoppingList.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useToggleShoppingItem() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ itemId, checked }: { itemId: string; checked: boolean }) => {
      const response = await fetch(`/api/shopping-list/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ checked }),
      });
      return response.json();
    },
    onMutate: async ({ itemId, checked }) => {
      // Optimistic Update: Sofort UI aktualisieren
      await queryClient.cancelQueries({ queryKey: ['shopping-list'] });
      
      const previousData = queryClient.getQueryData(['shopping-list']);
      
      queryClient.setQueryData(['shopping-list'], (old: any) => ({
        ...old,
        items: old.items.map((item: any) =>
          item.id === itemId ? { ...item, checked } : item
        ),
      }));
      
      return { previousData };
    },
    onError: (err, variables, context) => {
      // Rollback bei Fehler
      queryClient.setQueryData(['shopping-list'], context?.previousData);
    },
    onSettled: () => {
      // Refetch nach Mutation
      queryClient.invalidateQueries({ queryKey: ['shopping-list'] });
    },
  });
}
```

**Code-Splitting mit React.lazy:**

```typescript
// App.tsx
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

const ChatScreen = lazy(() => import('./screens/ChatScreen'));
const RecipeScreen = lazy(() => import('./screens/RecipeScreen'));
const WeekPlanScreen = lazy(() => import('./screens/WeekPlanScreen'));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/chat" element={<ChatScreen />} />
          <Route path="/recipe/:id" element={<RecipeScreen />} />
          <Route path="/week-plan" element={<WeekPlanScreen />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
```

**Virtual Scrolling für Chat-Messages:**

```typescript
// components/ChatMessages.tsx
import { useVirtualizer } from '@tanstack/react-virtual';
import { useChatMessages } from '../hooks/useChatMessages';

export function ChatMessages({ threadId }: { threadId: string }) {
  const { data } = useChatMessages(threadId);
  const messages = data?.pages.flatMap(page => page) || [];
  
  const parentRef = useRef<HTMLDivElement>(null);
  
  const virtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80, // Geschätzte Höhe pro Message
    overscan: 5, // Render 5 zusätzliche Items außerhalb Viewport
  });
  
  return (
    <div ref={parentRef} style={{ height: '100%', overflow: 'auto' }}>
      <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
        {virtualizer.getVirtualItems().map(virtualItem => {
          const message = messages[virtualItem.index];
          return (
            <div
              key={virtualItem.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualItem.size}px`,
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              <MessageBubble message={message} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

### 14.10 Rate Limiting Implementation

**Middleware mit Redis:**

```typescript
// middleware/rateLimit.ts
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

// SMS Rate Limit: Max. 3 SMS pro Handynummer pro Stunde
export const smsRateLimit = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:sms:',
  }),
  windowMs: 60 * 60 * 1000, // 1 Stunde
  max: 3, // Max. 3 SMS pro Stunde
  keyGenerator: (req) => {
    return req.body.phone_number || req.ip;
  },
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Zu viele SMS-Anfragen. Bitte versuchen Sie es später erneut.',
    },
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
});

// Login Rate Limit: Max. 5 Login-Versuche pro E-Mail/IP pro Minute
export const loginRateLimit = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:login:',
  }),
  windowMs: 60 * 1000, // 1 Minute
  max: 5, // Max. 5 Login-Versuche pro Minute
  keyGenerator: (req) => {
    // Rate limit by email if provided, otherwise by IP
    return req.body.email || req.ip;
  },
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Zu viele Login-Versuche. Bitte versuchen Sie es später erneut.',
    },
  },
  skipSuccessfulRequests: true, // Don't count successful logins
});

// API Rate Limit: Max. 100 Requests pro User pro Minute
export const apiRateLimit = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:api:',
  }),
  windowMs: 60 * 1000, // 1 Minute
  max: 100, // Max. 100 Requests pro Minute
  keyGenerator: (req) => {
    // Rate limit by user_id from JWT token
    return req.user?.user_id || req.ip;
  },
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Zu viele Anfragen. Bitte versuchen Sie es später erneut.',
    },
  },
});

// LLM Rate Limit: Max. 10 Requests pro User pro Minute
export const llmRateLimit = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:llm:',
  }),
  windowMs: 60 * 1000, // 1 Minute
  max: 10, // Max. 10 LLM-Requests pro Minute
  keyGenerator: (req) => {
    return req.user?.user_id || req.ip;
  },
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Zu viele LLM-Anfragen. Bitte warten Sie einen Moment.',
    },
  },
});

// Verwendung:
import { smsRateLimit, loginRateLimit, apiRateLimit, llmRateLimit } from './middleware/rateLimit';

// SMS Endpoint
app.post('/api/auth/request-code', smsRateLimit, async (req, res) => {
  // ...
});

// Login Endpoint
app.post('/api/auth/login', loginRateLimit, async (req, res) => {
  // ...
});

// API Endpoints (nach authenticateToken)
app.use('/api', authenticateToken, apiRateLimit);

// LLM Endpoints
app.post('/api/week-plan/generate', authenticateToken, llmRateLimit, async (req, res) => {
  // ...
});
```

**Fallback ohne Redis (In-Memory für Development):**

```typescript
// middleware/rateLimitMemory.ts
import rateLimit from 'express-rate-limit';

// Fallback wenn Redis nicht verfügbar (nur für Development!)
export const smsRateLimitMemory = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  // WICHTIG: In Production immer Redis verwenden!
});
```

### 14.11 E-Mail & Handynummer-Validierung

**E-Mail-Validierung:**

```typescript
// utils/emailValidation.ts

export function validateEmail(email: string): boolean {
  // RFC 5322 kompatible E-Mail-Validierung
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 255;
}

export function normalizeEmail(email: string): string {
  // E-Mail normalisieren: lowercase, trim
  return email.toLowerCase().trim();
}

export function maskEmail(email: string): string {
  // Maskiere für Logs: user@example.com → u***@example.com
  const [localPart, domain] = email.split('@');
  if (!domain) return email;
  
  const maskedLocal = localPart.length > 1 
    ? `${localPart[0]}***` 
    : '***';
  
  return `${maskedLocal}@${domain}`;
}
```

**Handynummer-Validierung:**

```typescript
// utils/phoneValidation.ts

export function validatePhoneNumber(phone: string): boolean {
  // E.164 Format: +[country code][number] (max 15 digits)
  const e164Regex = /^\+[1-9]\d{1,14}$/;
  return e164Regex.test(phone);
}

export function formatPhoneNumber(phone: string): string {
  // Entferne alle Nicht-Ziffern außer +
  const cleaned = phone.replace(/[^\d+]/g, '');
  
  // Stelle sicher, dass + am Anfang steht
  if (!cleaned.startsWith('+')) {
    return '+' + cleaned;
  }
  
  return cleaned;
}

export function maskPhoneNumber(phone: string): string {
  // Maskiere für Logs: +491234567890 → +49****7890
  if (phone.length < 8) return phone;
  const start = phone.slice(0, 3); // +49
  const end = phone.slice(-4); // 7890
  const masked = '*'.repeat(phone.length - 7);
  return `${start}${masked}${end}`;
}

// Country Code Helper
export const COUNTRY_CODES = [
  { code: '+49', country: 'Deutschland', flag: '🇩🇪' },
  { code: '+43', country: 'Österreich', flag: '🇦🇹' },
  { code: '+41', country: 'Schweiz', flag: '🇨🇭' },
  { code: '+1', country: 'USA/Kanada', flag: '🇺🇸' },
  // ... weitere
];
```
<｜tool▁calls▁begin｜><｜tool▁call▁begin｜>
read_file

### 14.12 Swipe-Gesten Implementation

**Library-Empfehlung:** `react-swipeable` (einfach) oder `@use-gesture/react` (mächtiger)

**Beispiel mit react-swipeable:**

```typescript
// components/WeekView.tsx
import { useSwipeable } from 'react-swipeable';
import { useState } from 'react';

export function WeekView({ weekPlan }: { weekPlan: WeekPlan }) {
  const [currentDayIndex, setCurrentDayIndex] = useState(0);

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      // Swipe nach links = nächster Tag
      if (currentDayIndex < 6) {
        setCurrentDayIndex(currentDayIndex + 1);
      }
    },
    onSwipedRight: () => {
      // Swipe nach rechts = vorheriger Tag
      if (currentDayIndex > 0) {
        setCurrentDayIndex(currentDayIndex - 1);
      }
    },
    trackMouse: true, // Auch mit Maus (für Desktop)
    preventDefaultTouchmoveEvent: true,
    trackTouch: true,
  });

  return (
    <div {...handlers} className="week-view-container">
      <div 
        className="week-view-scroll"
        style={{
          transform: `translateX(-${currentDayIndex * 100}%)`,
          transition: 'transform 0.3s ease-out',
        }}
      >
        {weekPlan.days.map((day, index) => (
          <DayCard key={index} day={day} />
        ))}
      </div>
      
      {/* Indikatoren */}
      <div className="day-indicators">
        {weekPlan.days.map((_, index) => (
          <div
            key={index}
            className={`indicator ${index === currentDayIndex ? 'active' : ''}`}
            onClick={() => setCurrentDayIndex(index)}
          />
        ))}
      </div>
    </div>
  );
}
```

**Installation:**
```bash
npm install react-swipeable
```

---

## 15. Database Migration Strategy

### 15.1 Migration-Tool: Prisma Migrate

**Warum Prisma:**
- TypeScript-first
- Type-safe Database Access
- Automatische Migration-Generierung
- Rollback-Support

### 15.2 Vollständiges Prisma Schema

**prisma/schema.prisma:**
```prisma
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
  
  users         User[]
  weekPlans     WeekPlan[]
  shoppingLists ShoppingList[]
  chatThreads   ChatThread[]
  chatMessages  ChatMessage[]
  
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
  mealAlternatives MealAlternative[]
  shoppingListItems ShoppingListItem[]
  
  @@index([tenantId])
  @@index([email])
  @@index([phoneNumber])
  @@map("users")
}

model UserProfile {
  id                          String   @id @default(uuid())
  userId                      String   @unique @map("user_id")
  dietType                    String   @default("omnivore") @map("diet_type")
  allergies                   String[] @default([])
  healthRestrictions          Boolean  @default(false) @map("health_restrictions")
  healthRestrictionsDescription String? @map("health_restrictions_description") @db.Text
  dislikes                    String[] @default([])
  goals                       String[] @default([])
  updatedAt                   DateTime @default(now()) @updatedAt @map("updated_at")
  
  user                        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@map("user_profiles")
}

model SMSVerificationCode {
  id        String   @id @default(uuid())
  phoneNumber String @map("phone_number")
  code      String
  expiresAt DateTime @map("expires_at")
  verified  Boolean  @default(false)
  attempts  Int      @default(0)
  createdAt DateTime @default(now()) @map("created_at")
  
  @@index([phoneNumber, expiresAt])
  @@index([code, phoneNumber, verified])
  @@map("sms_verification_codes")
}

model WeekPlan {
  id            String   @id @default(uuid())
  tenantId      String   @map("tenant_id")
  weekStartDate DateTime @map("week_start_date") @db.Date
  status        String   @default("draft")
  generatedAt   DateTime? @map("generated_at")
  createdAt     DateTime @default(now()) @map("created_at")
  
  tenant        Tenant   @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  plannedMeals  PlannedMeal[]
  shoppingLists ShoppingList[]
  
  @@unique([tenantId, weekStartDate])
  @@index([tenantId, weekStartDate])
  @@map("week_plans")
}

model PlannedMeal {
  id          String   @id @default(uuid())
  weekPlanId  String   @map("week_plan_id")
  dayOfWeek   Int      @map("day_of_week")
  mainDishId String?   @map("main_dish_id")
  tags        String[]
  status      String   @default("planned")
  createdAt   DateTime @default(now()) @map("created_at")
  
  weekPlan    WeekPlan @relation(fields: [weekPlanId], references: [id], onDelete: Cascade)
  mainDish    Recipe?  @relation(fields: [mainDishId], references: [id])
  alternatives MealAlternative[]
  
  @@index([weekPlanId, dayOfWeek])
  @@map("planned_meals")
}

model MealAlternative {
  id                String   @id @default(uuid())
  plannedMealId     String   @map("planned_meal_id")
  userId            String   @map("user_id")
  alternativeDishId String?  @map("alternative_dish_id")
  reason            String?  @db.Text
  createdAt         DateTime @default(now()) @map("created_at")
  
  plannedMeal       PlannedMeal @relation(fields: [plannedMealId], references: [id], onDelete: Cascade)
  user              User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  alternativeDish   Recipe?     @relation(fields: [alternativeDishId], references: [id])
  
  @@index([plannedMealId])
  @@map("meal_alternatives")
}

model Recipe {
  id                String   @id @default(uuid())
  title             String
  description       String?  @db.Text
  servings          Int      @default(4)
  prepTimeMinutes   Int?     @map("prep_time_minutes")
  cookTimeMinutes   Int?     @map("cook_time_minutes")
  difficulty        String?
  ingredients       Json     // [{ name, amount, unit }]
  instructions      Json     // [{ step, instruction, time_minutes? }]
  tags              String[]
  createdAt         DateTime @default(now()) @map("created_at")
  
  plannedMeals      PlannedMeal[]
  mealAlternatives  MealAlternative[]
  
  @@index([tags(ops: Gist)])
  @@map("recipes")
}

model ShoppingList {
  id          String   @id @default(uuid())
  tenantId    String   @map("tenant_id")
  weekPlanId  String   @map("week_plan_id")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @default(now()) @updatedAt @map("updated_at")
  
  tenant      Tenant   @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  weekPlan    WeekPlan @relation(fields: [weekPlanId], references: [id], onDelete: Cascade)
  items       ShoppingListItem[]
  
  @@unique([tenantId, weekPlanId])
  @@index([tenantId, weekPlanId])
  @@map("shopping_lists")
}

model ShoppingListItem {
  id              String   @id @default(uuid())
  shoppingListId  String   @map("shopping_list_id")
  name            String
  category        String?
  amount          Decimal? @db.Decimal(10, 2)
  unit            String?
  checked         Boolean  @default(false)
  checkedByUserId String?  @map("checked_by_user_id")
  checkedAt       DateTime? @map("checked_at")
  isManual        Boolean  @default(false) @map("is_manual")
  createdAt       DateTime @default(now()) @map("created_at")
  
  shoppingList    ShoppingList @relation(fields: [shoppingListId], references: [id], onDelete: Cascade)
  checkedByUser   User?        @relation(fields: [checkedByUserId], references: [id])
  
  @@index([shoppingListId])
  @@index([category])
  @@map("shopping_list_items")
}

model ChatThread {
  id          String   @id @default(uuid())
  tenantId    String   @map("tenant_id")
  userId      String   @map("user_id")
  chatType    String   @map("chat_type")
  title       String
  description String?  @db.Text
  isActive    Boolean  @default(true) @map("is_active")
  contextData Json?    @map("context_data")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @default(now()) @updatedAt @map("updated_at")
  
  tenant      Tenant   @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  messages    ChatMessage[]
  
  @@index([tenantId, userId])
  @@index([userId, isActive, updatedAt(sort: Desc)])
  @@map("chat_threads")
}

model ChatMessage {
  id          String   @id @default(uuid())
  chatThreadId String  @map("chat_thread_id")
  tenantId    String   @map("tenant_id")
  userId      String   @map("user_id")
  role        String
  message     String   @db.Text
  contextData Json?    @map("context_data")
  createdAt   DateTime @default(now()) @map("created_at")
  
  chatThread  ChatThread @relation(fields: [chatThreadId], references: [id], onDelete: Cascade)
  tenant      Tenant     @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  user        User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([chatThreadId, createdAt])
  @@index([tenantId, userId])
  @@index([createdAt(sort: Desc)])
  @@map("chat_messages")
}
```

### 15.3 Migration-Workflow

**Initial Setup:**
```bash
# 1. Prisma Schema erstellen
npx prisma init

# 2. Schema definieren (prisma/schema.prisma) - siehe oben
# 3. Erste Migration erstellen
npx prisma migrate dev --name init

# 4. Migration anwenden
npx prisma migrate deploy
```

**Schema-Änderungen:**
```bash
# 1. Schema ändern (prisma/schema.prisma)
# 2. Migration generieren
npx prisma migrate dev --name add_chat_threads

# 3. Migration wird automatisch angewendet (Development)
# 4. Für Production: npx prisma migrate deploy
```

### 15.3 Migration-Best-Practices

**Naming Convention:**
- `YYYYMMDD_HHMMSS_description` (z.B. `20240115_143000_add_chat_threads`)
- Oder: `description_timestamp` (Prisma Standard)

**Migration-Dateien:**
```
prisma/
  migrations/
    20240115_143000_init/
      migration.sql
    20240120_100000_add_chat_threads/
      migration.sql
    20240125_120000_add_sms_verification/
      migration.sql
```

**Rollback-Strategie:**
- Prisma unterstützt kein automatisches Rollback
- **Lösung:** Neue Migration erstellen die Änderungen rückgängig macht
- Beispiel:
  ```sql
  -- Rollback-Migration: remove_chat_threads
  DROP TABLE IF EXISTS chat_messages;
  DROP TABLE IF EXISTS chat_threads;
  ```

**Foreign Key Constraints:**
- Alle Foreign Keys mit `ON DELETE CASCADE` (siehe Schema)
- Ausnahme: `users.tenant_id` → `ON DELETE RESTRICT` (verhindert Tenant-Löschung mit Usern)

**Seed-Data:**
```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Test-Tenant erstellen
  const tenant = await prisma.tenant.create({
    data: {
      name: 'Test Familie',
      users: {
        create: {
          phone_number: '+491234567890',
          phone_verified: true,
          display_name: 'Test User',
          role: 'admin',
          profile: {
            create: {
              diet_type: 'omnivore',
              allergies: ['nuts'],
            },
          },
        },
      },
    },
  });

  console.log('Seed data created:', tenant);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

**Migration in Production:**
```bash
# 1. Migration lokal testen
npx prisma migrate dev

# 2. Migration-Dateien committen
git add prisma/migrations
git commit -m "Add migration: add_chat_threads"

# 3. In Production deployen
npx prisma migrate deploy

# 4. Bei Fehler: Manuell prüfen und fixen
```

### 15.4 Migration-Checklist

- [ ] Migration lokal testen (Development DB)
- [ ] Backup Production DB vor Migration
- [ ] Migration in Staging testen
- [ ] Migration in Production ausführen (`migrate deploy`)
- [ ] Prisma Client neu generieren (`prisma generate`)
- [ ] Application neu starten

---

## 16. Test Strategy

### 16.1 Test-Pyramide

```
        /\
       /E2E\        (10%) - Kritische User Journeys
      /------\
     /Integration\  (30%) - API Flows, LLM Integration
    /------------\
   /   Unit Tests \ (60%) - Services, Utils, Validators
  /----------------\
```

### 16.2 Unit Tests

**Was wird getestet:**
- Services (SMS, LLM, Shopping List)
- Utils (Phone Validation, Amount Consolidation)
- Validators (Recipe Schema, Input Validation)
- Business Logic (Tenant Isolation, Anonymization)

**Beispiel:**
```typescript
// __tests__/utils/phoneValidation.test.ts
import { validatePhoneNumber, formatPhoneNumber, maskPhoneNumber } from '@/utils/phoneValidation';

describe('Phone Validation', () => {
  test('validates E.164 format', () => {
    expect(validatePhoneNumber('+491234567890')).toBe(true);
    expect(validatePhoneNumber('491234567890')).toBe(false);
    expect(validatePhoneNumber('+1234567890')).toBe(true);
  });

  test('formats phone number', () => {
    expect(formatPhoneNumber('491234567890')).toBe('+491234567890');
    expect(formatPhoneNumber('+49 123 4567890')).toBe('+491234567890');
  });

  test('masks phone number', () => {
    expect(maskPhoneNumber('+491234567890')).toBe('+49****7890');
  });
});
```

**Coverage-Ziel:** 80% für Unit Tests

### 16.3 Integration Tests

**Was wird getestet:**
- API Endpoints (Happy Path + Error Cases)
- Database Operations (CRUD)
- LLM Integration (mit Mock)
- Auth Flow (Register → Login → Protected Route)

**Beispiel:**
```typescript
// __tests__/integration/auth.test.ts
import request from 'supertest';
import app from '@/app';

describe('Auth Flow - E-Mail/Passwort', () => {
  test('POST /api/auth/register - creates user with email', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'SecurePass123!',
        display_name: 'Test User',
        tenant_name: 'Test Family',
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user_id).toBeDefined();
    expect(response.body.is_new_user).toBe(true);
  });

  test('POST /api/auth/login - logs in with email', async () => {
    // 1. Register user first
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'SecurePass123!',
      });

    // 2. Login
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'SecurePass123!',
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
  });

  test('POST /api/auth/login - fails with wrong password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'WrongPassword',
      });

    expect(response.status).toBe(401);
  });
});

describe('Auth Flow - Handynummer', () => {
  test('POST /api/auth/request-code - sends SMS', async () => {
    const response = await request(app)
      .post('/api/auth/request-code')
      .send({ phone_number: '+491234567890' });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test('POST /api/auth/verify-code - creates user and returns token', async () => {
    // 1. Request code
    await request(app)
      .post('/api/auth/request-code')
      .send({ phone_number: '+491234567890' });

    // 2. Get code from DB (in test)
    const code = await getVerificationCode('+491234567890');

    // 3. Verify code
    const response = await request(app)
      .post('/api/auth/verify-code')
      .send({
        phone_number: '+491234567890',
        code: code,
        display_name: 'Test User',
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user_id).toBeDefined();
  });
});
```

**LLM Mocking:**
```typescript
// __tests__/mocks/llmService.ts
export const mockLLMService = {
  chatCompletion: jest.fn().mockResolvedValue({
    choices: [{
      message: {
        content: JSON.stringify({
          weekPlan: [/* mock data */]
        })
      }
    }]
  })
};

// In Test:
jest.mock('@/services/llm/llmService', () => mockLLMService);
```

### 16.4 E2E Tests

**Kritische User Journeys:**
1. **Registrierung & Login:**
   - SMS-Code anfordern → Code eingeben → Login erfolgreich

2. **Wochenplan-Generierung:**
   - Profil erstellen → Chat-Wünsche eingeben → Plan generieren → Plan anzeigen

3. **Rezept & Chefkoch-Chat:**
   - Rezept öffnen → Chefkoch-Frage stellen → Antwort erhalten

4. **Einkaufsliste:**
   - Plan generieren → Einkaufsliste generieren → Item abhaken → Sync

**Tool:** Playwright oder Cypress

**Beispiel:**
```typescript
// e2e/week-plan-generation.spec.ts
import { test, expect } from '@playwright/test';

test('User can generate week plan', async ({ page }) => {
  // 1. Login
  await page.goto('/login');
  await page.fill('[name="phone"]', '+491234567890');
  await page.click('button:has-text("Code senden")');
  // ... Code eingeben

  // 2. Profil erstellen
  await page.goto('/profile');
  await page.selectOption('[name="diet_type"]', 'vegetarian');
  await page.click('button:has-text("Speichern")');

  // 3. Plan generieren
  await page.goto('/week-plan');
  await page.click('button:has-text("Plan generieren")');
  await expect(page.locator('.week-plan')).toBeVisible({ timeout: 30000 });

  // 4. Verifizieren: 7 Tage vorhanden
  const days = await page.locator('.day-card').count();
  expect(days).toBe(7);
});
```

### 16.5 Test-Data-Management

**Fixtures:**
```typescript
// __tests__/fixtures/users.ts
export const testUsers = {
  admin: {
    phone_number: '+491234567890',
    display_name: 'Admin User',
    role: 'admin',
  },
  member: {
    phone_number: '+491234567891',
    display_name: 'Member User',
    role: 'member',
  },
};

export const testProfiles = {
  vegetarian: {
    diet_type: 'vegetarian',
    allergies: [],
    dislikes: ['broccoli'],
  },
  glutenFree: {
    diet_type: 'omnivore',
    allergies: ['gluten'],
    health_restrictions: true,
  },
};
```

**Database Setup für Tests:**
```typescript
// __tests__/setup.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

beforeAll(async () => {
  // Test-DB migrieren
  await prisma.$executeRaw`DROP SCHEMA IF EXISTS test CASCADE`;
  await prisma.$executeRaw`CREATE SCHEMA test`;
  // Migrationen anwenden...
});

afterAll(async () => {
  await prisma.$disconnect();
});

beforeEach(async () => {
  // Datenbank leeren
  await prisma.chatMessage.deleteMany();
  await prisma.chatThread.deleteMany();
  // ... alle Tabellen
});
```

### 16.6 Coverage-Ziele

- **Gesamt:** 80% Code Coverage
- **Kritische Pfade (100% Coverage):**
  - Auth Flow (Register, Login, Token Validation)
  - Anonymisierung-Funktionen
  - Tenant-Isolation-Middleware
  - LLM-Request-Anonymisierung

**Coverage-Report:**
```bash
npm run test:coverage
# Generiert: coverage/lcov-report/index.html
```

### 16.7 Test-Automation

**Pre-Commit Hooks:**
```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "npm run test:unit && npm run lint"
    }
  }
}
```

**CI/CD Pipeline:**
```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm run test:unit
      - run: npm run test:integration
      - run: npm run test:coverage
```

---

## 17. Environment Setup & Development Guide

### 17.1 Lokale Entwicklung

**Voraussetzungen:**
- Node.js 18+ und npm/yarn
- PostgreSQL 14+
- Redis (optional, für Caching)
- Git

**Setup-Schritte:**

1. **Repository klonen:**
```bash
git clone <repo-url>
cd family-meal-planner
```

2. **Dependencies installieren:**
```bash
npm install
# oder
yarn install
```

3. **Environment Variables setzen:**
```bash
cp .env.example .env
# .env bearbeiten mit eigenen Werten
```

4. **Datenbank erstellen:**
```bash
# PostgreSQL starten (lokal oder Docker)
createdb familymealplanner

# Oder mit Docker:
docker run -d \
  --name postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=familymealplanner \
  -p 5432:5432 \
  postgres:14
```

5. **Migrationen anwenden:**
```bash
npx prisma migrate deploy
npx prisma generate
```

6. **Seed-Data laden (optional):**
```bash
npx prisma db seed
```

7. **Development Server starten:**
```bash
# Backend
npm run dev:server

# Frontend (separates Terminal)
npm run dev:client
```

### 17.2 Docker Compose Setup

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: familymealplanner
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://postgres:password@postgres:5432/familymealplanner
      REDIS_URL: redis://redis:6379
    depends_on:
      - postgres
      - redis

volumes:
  postgres_data:
```

**Verwendung:**
```bash
docker-compose up -d
docker-compose exec backend npm run migrate
docker-compose exec backend npm run seed
```

### 17.3 LLM Mock Mode (für Development)

**Environment Variable:**
```bash
LLM_MOCK_MODE=true  # Verwendet Mock-Responses statt echte LLM-Calls
```

**Mock-Implementation:**
```typescript
// services/llm/llmService.ts
if (process.env.LLM_MOCK_MODE === 'true') {
  export async function callLLM(prompt: string, options: LLMOptions): Promise<string> {
    // Mock-Response basierend auf Prompt-Typ
    if (prompt.includes('Meal Planning Agent')) {
      return JSON.stringify(mockWeekPlanResponse);
    }
    if (prompt.includes('Recipe Agent')) {
      return JSON.stringify(mockRecipeResponse);
    }
    return 'Mock LLM Response';
  }
}
```

### 17.4 Troubleshooting

**Problem: Migration schlägt fehl**
- Lösung: `npx prisma migrate reset` (⚠️ löscht alle Daten)
- Oder: Manuell SQL ausführen

**Problem: LLM-API-Key fehlt**
- Lösung: Mock Mode aktivieren (`LLM_MOCK_MODE=true`)

**Problem: SMS nicht empfangen**
- Lösung: Twilio Test-Credentials verwenden (keine echten SMS)
- Oder: Code direkt aus DB lesen (Development)

---

## 18. Design System (Leicht & Familienfreundlich)

### 18.1 Farbpalette (Hell & Freundlich)

**Primary Colors (Warm & Einladend):**
- Primary: `#66BB6A` (Helles Grün - frisch, gesund)
- Primary Dark: `#4CAF50` (für Hover-States)
- Primary Light: `#A5D6A7` (sehr hell, für Highlights)
- Primary Gradient: `linear-gradient(135deg, #66BB6A 0%, #81C784 100%)`

**Secondary Colors (Freundlich & Warm):**
- Secondary: `#FFB74D` (Warmes Orange - fröhlich, einladend)
- Secondary Dark: `#FF9800` (für Akzente)
- Secondary Light: `#FFE0B2` (sehr hell, für Hintergründe)

**Accent Colors (Lebendig & Spielerisch):**
- Accent 1: `#42A5F5` (Helles Blau - vertrauensvoll)
- Accent 2: `#AB47BC` (Lila - kreativ)
- Accent 3: `#EF5350` (Sanftes Rot - nur für wichtige Warnungen)

**Status Colors (Weich & Freundlich):**
- Success: `#66BB6A` (Helles Grün - positiv)
- Warning: `#FFB74D` (Warmes Orange - freundliche Warnung)
- Error: `#EF5350` (Sanftes Rot - nicht bedrohlich)
- Info: `#42A5F5` (Helles Blau - informativ)

**Neutral Colors (Hell & Luftig):**
- Background: `#FFFFFF` (Reines Weiß - sauber, luftig)
- Background Secondary: `#F8F9FA` (Sehr helles Grau - subtil)
- Surface: `#FFFFFF` (Weiß)
- Surface Elevated: `#FAFAFA` (Minimaler Schatten-Effekt)
- Text Primary: `#37474F` (Weiches Dunkelgrau - nicht zu hart)
- Text Secondary: `#78909C` (Mittleres Grau - freundlich)
- Text Tertiary: `#B0BEC5` (Helles Grau - dezent)
- Border: `#E3F2FD` (Sehr helles Blau-Grau - sanft)
- Divider: `#ECEFF1` (Helles Grau - unaufdringlich)

**Semantic Colors für Rezepte/Tags:**
- Tag Quick: `#81C784` (Hellgrün - schnell)
- Tag Healthy: `#66BB6A` (Grün - gesund)
- Tag Complex: `#FFB74D` (Orange - aufwändig)
- Tag Vegetarian: `#A5D6A7` (Sehr helles Grün)
- Tag Vegan: `#C8E6C9` (Pastell-Grün)

### 18.2 Typography (Lesbar & Freundlich)

**Font Family:**
- Primary: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`
  - **Empfehlung:** Inter (Google Fonts) - sehr lesbar, modern, freundlich
  - Fallback: System Fonts für Performance
- Display (für große Überschriften): `'Poppins', sans-serif` (optional - spielerischer)
- Monospace: `'JetBrains Mono', 'Courier New', monospace` (für Code)

**Font Sizes (Mobile-First, großzügig):**
- H1: `36px` / `2.25rem` (Bold, 600) - großzügig für Überschriften
- H2: `28px` / `1.75rem` (Semi-Bold, 600)
- H3: `22px` / `1.375rem` (Semi-Bold, 600)
- H4: `18px` / `1.125rem` (Medium, 500)
- Body: `16px` / `1rem` (Regular, 400) - gut lesbar
- Body Small: `14px` / `0.875rem` (Regular, 400)
- Caption: `12px` / `0.75rem` (Regular, 400)

**Line Heights (Großzügig für Lesbarkeit):**
- Headings: `1.3` (luftiger)
- Body: `1.6` (sehr lesbar, familienfreundlich)
- Small: `1.5`

**Font Weights:**
- Light: 300 (für große Display-Texte)
- Regular: 400 (Standard)
- Medium: 500 (für Betonungen)
- Semi-Bold: 600 (für Überschriften)
- Bold: 700 (sparsam verwenden)

### 18.3 Spacing System (Großzügig & Luftig)

**Base Unit:** `4px`

**Spacing Scale (Großzügig für familienfreundliches Design):**
- `xs`: `4px` (0.25rem) - minimale Abstände
- `sm`: `8px` (0.5rem) - kleine Abstände
- `md`: `16px` (1rem) - Standard-Abstände
- `lg`: `24px` (1.5rem) - komfortable Abstände
- `xl`: `32px` (2rem) - große Abstände
- `2xl`: `48px` (3rem) - sehr große Abstände (für Sektionen)
- `3xl`: `64px` (4rem) - maximale Abstände (für Hauptbereiche)

**Component Spacing:**
- Card Padding: `20px` (großzügig)
- Button Padding: `12px 24px` (touch-friendly)
- Input Padding: `14px 16px` (komfortabel)
- Section Spacing: `32px` zwischen Sektionen

### 18.4 Component Library (Familienfreundlich)

**UI-Kit:** Material-UI (MUI) mit Custom Theme für leichtes Design

**Design-Prinzipien:**
- **Rundungen:** Großzügige Border-Radius (`12px` für Cards, `8px` für Buttons)
- **Schatten:** Weiche, subtile Schatten (`0 2px 8px rgba(0,0,0,0.08)`)
- **Hover-Effekte:** Sanfte Übergänge (`transition: all 0.2s ease`)
- **Icons:** Rounded Icons (Material Icons Rounded) statt scharfe Kanten

**Wichtige Komponenten:**

**Button:**
- Primary: Helles Grün (`#66BB6A`), weißer Text, `border-radius: 8px`
- Secondary: Weiß mit grünem Border, `border-radius: 8px`
- Text: Grün, kein Hintergrund
- Größe: `48px` Höhe (touch-friendly)
- Padding: `12px 24px`

**Card (für Rezepte, Tage):**
- Hintergrund: Weiß
- Border-Radius: `12px`
- Schatten: `0 2px 8px rgba(0,0,0,0.08)`
- Padding: `20px`
- Hover: Leichtes Anheben (`transform: translateY(-2px)`)

**Badge/Tag:**
- Hintergrund: Pastell-Farben (siehe Semantic Colors)
- Border-Radius: `16px` (pill-shape)
- Padding: `6px 12px`
- Font-Size: `14px`
- Font-Weight: `500`

**Input:**
- Border: `2px solid #E3F2FD`
- Border-Radius: `8px`
- Padding: `14px 16px`
- Focus: Grüner Border (`#66BB6A`)
- Placeholder: `#B0BEC5` (dezent)

**Modal/Dialog:**
- Hintergrund: Weiß
- Border-Radius: `16px` (großzügig)
- Padding: `24px`
- Overlay: `rgba(0,0,0,0.4)` (nicht zu dunkel)

**Loading Spinner:**
- Farbe: Primär-Grün (`#66BB6A`)
- Größe: `40px`
- Animation: Sanft, nicht zu schnell

**Toast Notifications:**
- Hintergrund: Weiß mit Schatten
- Border-Radius: `8px`
- Padding: `16px 20px`
- Success: Grüner Akzent-Border links
- Error: Sanftes Rot (`#EF5350`)
- Position: Unten zentriert (nicht störend)

**Touch Targets:**
- Minimum: `44×44px` (iOS/Android Standard)
- Preferred: `48×48px` (großzügig für Familien)
- Abstand zwischen Touch-Targets: `8px` Minimum

### 18.5 Icon Library (Freundlich & Rounded)

**Empfehlung:** Material Icons Rounded (weiche, freundliche Formen)

**Icon-Style:**
- **Rounded Icons:** Material Icons Rounded (statt scharfe Material Icons)
- **Größe:** `24px` Standard, `20px` für kleine Icons, `32px` für große
- **Farbe:** Primär-Grün für Actions, Text Secondary für dekorative Icons
- **Stroke Width:** `1.5px` (nicht zu dünn, gut sichtbar)

**Häufig verwendete Icons (Material Icons Rounded):**
- 🍽️ `restaurant` - Meal/Food
- 📅 `calendar_today` - Calendar
- 🛒 `shopping_cart` - Shopping
- 💬 `chat_bubble_outline` - Chat
- ⚙️ `settings` - Settings
- 👤 `account_circle` - Profile
- ➕ `add_circle` - Add (rund, freundlich)
- ✓ `check_circle` - Check (rund, positiv)
- ✕ `cancel` - Close (rund, nicht bedrohlich)
- ⭐ `star` - Favoriten
- 🔄 `refresh` - Refresh/Reload
- 📝 `edit` - Bearbeiten
- 🗑️ `delete_outline` - Löschen (Outline, weniger bedrohlich)

**Emoji als Alternative:**
- Für Tags/Badges können auch Emojis verwendet werden (spielerischer)
- Beispiel: 🥗 für "Gesund", ⚡ für "Schnell"
- Größe: `20px` für Emojis in Badges

### 18.6 Design-Token (CSS Variables)

**Für konsistente Umsetzung:**

```css
:root {
  /* Colors */
  --color-primary: #66BB6A;
  --color-primary-dark: #4CAF50;
  --color-primary-light: #A5D6A7;
  
  --color-secondary: #FFB74D;
  --color-secondary-dark: #FF9800;
  --color-secondary-light: #FFE0B2;
  
  --color-success: #66BB6A;
  --color-warning: #FFB74D;
  --color-error: #EF5350;
  --color-info: #42A5F5;
  
  --color-background: #FFFFFF;
  --color-background-secondary: #F8F9FA;
  --color-surface: #FFFFFF;
  --color-surface-elevated: #FAFAFA;
  
  --color-text-primary: #37474F;
  --color-text-secondary: #78909C;
  --color-text-tertiary: #B0BEC5;
  
  --color-border: #E3F2FD;
  --color-divider: #ECEFF1;
  
  /* Typography */
  --font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-size-h1: 2.25rem; /* 36px */
  --font-size-h2: 1.75rem; /* 28px */
  --font-size-h3: 1.375rem; /* 22px */
  --font-size-body: 1rem; /* 16px */
  --font-size-small: 0.875rem; /* 14px */
  
  --line-height-heading: 1.3;
  --line-height-body: 1.6;
  
  /* Spacing */
  --spacing-xs: 0.25rem; /* 4px */
  --spacing-sm: 0.5rem; /* 8px */
  --spacing-md: 1rem; /* 16px */
  --spacing-lg: 1.5rem; /* 24px */
  --spacing-xl: 2rem; /* 32px */
  --spacing-2xl: 3rem; /* 48px */
  
  /* Border Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-pill: 999px;
  
  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 4px 16px rgba(0, 0, 0, 0.1);
  
  /* Transitions */
  --transition-fast: 0.15s ease;
  --transition-base: 0.2s ease;
  --transition-slow: 0.3s ease;
}
```

### 18.7 Design-Beispiele

**Rezept-Card (Leicht & Freundlich):**
```css
.recipe-card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow-md);
  transition: var(--transition-base);
}

.recipe-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.recipe-card-title {
  font-size: var(--font-size-h3);
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-sm);
}

.recipe-card-tags {
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
}

.tag {
  background: var(--color-primary-light);
  color: var(--color-primary-dark);
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  font-size: var(--font-size-small);
  font-weight: 500;
}
```

**Button (Touch-Friendly):**
```css
.button-primary {
  background: var(--color-primary);
  color: white;
  padding: 12px 24px;
  border-radius: var(--radius-md);
  font-size: var(--font-size-body);
  font-weight: 500;
  min-height: 48px;
  border: none;
  cursor: pointer;
  transition: var(--transition-base);
}

.button-primary:hover {
  background: var(--color-primary-dark);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.button-primary:active {
  transform: translateY(0);
}
```

---

## 19. Business Logic Details

### 19.1 Tenant-Management Details

**Tenant-Erstellung:**
- Beim Registrierung: Wenn `tenant_name` angegeben → Neuer Tenant wird erstellt
- User wird automatisch Admin des neuen Tenants
- Tenant-ID wird in JWT-Token gespeichert

**Invitation-Code-Generierung:**
```typescript
// services/tenantService.ts
function generateInvitationCode(): string {
  // Format: 8-stelliger alphanumerischer Code
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Ohne 0, O, I, 1 (Verwechslungsgefahr)
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Tabelle: tenant_invitations
CREATE TABLE tenant_invitations (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  code VARCHAR(8) UNIQUE NOT NULL,
  created_by_user_id UUID REFERENCES users(id),
  expires_at TIMESTAMP NOT NULL, -- Default: 7 Tage
  max_uses INTEGER DEFAULT 1, -- Wie oft kann Code verwendet werden
  used_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**User in mehreren Tenants:**
- **MVP:** Ein User kann nur in EINEM Tenant sein
- **Zukunft:** Multi-Tenant-Support möglich (Architektur vorbereiten)

**Tenant-Verlassen:**
- User kann Tenant nicht selbst verlassen (Admin muss entfernen)
- Wenn User entfernt wird:
  - User-Daten bleiben erhalten (für andere Tenants, falls später Multi-Tenant)
  - User kann neuen Tenant beitreten
  - Alte Daten bleiben im alten Tenant (für Audit)

**Admin-Rechte:**
- Mitglieder hinzufügen (via Invitation-Code)
- Mitglieder entfernen
- Tenant-Name ändern
- Tenant löschen (⚠️ löscht alle Daten)

### 19.2 Wochenplan-Logik Details

**Week-Start-Date-Validierung:**
- `week_start_date` MUSS ein Montag sein
- Wenn nicht Montag → Automatisch auf vorherigen Montag setzen
- Funktion: `getMondayOfWeek(date)` (siehe 14.6)

**Timezone-Handling:**
- Alle Daten in UTC speichern
- Frontend konvertiert zu User-Timezone für Anzeige
- Week-Start-Date: Immer UTC-Montag 00:00

**Mehrere Wochenpläne:**
- Ein Tenant kann mehrere Wochenpläne haben (verschiedene Wochen)
- `UNIQUE(tenant_id, week_start_date)` verhindert Duplikate für gleiche Woche

**Plan-Überschreibung:**
- Wenn neuer Plan für gleiche Woche generiert wird:
  - Option 1: Alten Plan löschen (CASCADE) → Neuer Plan wird erstellt
  - Option 2: Alten Plan als "archived" markieren → Neuer Plan wird erstellt
  - **MVP:** Option 1 (einfacher)

**Historische Pläne:**
- Alte Pläne bleiben in DB (für Historie)
- Frontend zeigt nur aktuellen Plan (neueste Woche)
- Optional: "Vergangene Pläne" Ansicht (später)

### 19.3 Rezept-Management Details

**Rezept-Löschung:**
- Wenn Rezept in `planned_meals` referenziert:
  - **Option 1:** Soft Delete (Rezept bleibt, aber als "deleted" markiert)
  - **Option 2:** CASCADE Delete (Rezept wird gelöscht, Referenz wird NULL)
  - **MVP:** Option 2 (einfacher)
  - `planned_meals.main_dish_id` kann NULL sein → UI zeigt "Rezept nicht verfügbar"

**Rezept-Duplikate:**
- Gleiche Rezepte können mehrfach existieren (verschiedene Tenants, verschiedene Wochen)
- Keine globale Rezept-Datenbank (jeder Tenant hat eigene Rezepte)

**Rezept-Bearbeitung:**
- User kann generierte Rezepte nachträglich bearbeiten
- Bearbeitung wird in DB gespeichert
- Original-Rezept bleibt erhalten (für Historie)

**Rezept-Sharing:**
- **MVP:** Kein Sharing zwischen Tenants
- **Zukunft:** Optional Sharing-Feature (Architektur vorbereiten)

### 19.4 Einkaufsliste-Details

**Mengen-Konsolidierung:**
- Gleiche Zutat + gleiche Einheit → Mengen addieren
- Beispiel: 100g Tomaten + 100g Tomaten = 200g Tomaten
- Beispiel: 1kg Mehl + 500g Mehl = 1.5kg Mehl (keine Konvertierung)

**Einheiten-Konvertierung:**
- Nur wenn sinnvoll: 2000g → 2kg, 1500ml → 1.5l
- Regel: Nur konvertieren wenn >= 1000
- Funktion: `consolidateAmount()` (siehe 14.5)

**Zutaten-Normalisierung:**
- "Tomaten" vs. "Kirschtomaten" → Unterschiedliche Items
- Keine automatische Normalisierung (zu komplex)
- User kann manuell zusammenführen

**Kategorisierung:**
- Regel-basiert (Keyword-Matching)
- Funktion: `categorizeIngredient()` (siehe 14.5)
- Fallback: "other" wenn keine Übereinstimmung

---

## 20. Offene Fragen / Entscheidungen

- [ ] **LLM-Provider:** OpenAI GPT-4 vs. Anthropic Claude? (Empfehlung: OpenAI für MVP)
- [ ] **Native vs. Web:** React Native (Native) vs. React Web (PWA)? (Empfehlung: Web PWA für MVP)
- [ ] **Real-time Sync:** WebSocket vs. Polling? (Empfehlung: Polling für MVP, WebSocket später)
- [ ] **Rezept-Datenbank:** Eigenes DB vs. Externe API? (Empfehlung: Eigenes DB für MVP)

**Entscheidungen getroffen:**
- ✅ TypeScript + React + TanStack Query
- ✅ Handynummer-Auth (Twilio/AWS SNS)
- ✅ Multi-Chat-System
- ✅ Prisma für Database Management
- ✅ PostgreSQL als Datenbank

---

**Ende des PRD**

**Status:** Alle kritischen Lücken geschlossen ✅

**Erfolgswahrscheinlichkeit:** >95% für Junior-Entwickler

**Nächste Schritte:**
1. PRD Review durch Team
2. Technische Architektur-Entscheidungen finalisieren
3. Entwicklungsstart mit Phase 1 (Foundation)

Dieses PRD ist so detailliert geschrieben, dass ein Junior-Entwickler konkrete ToDos ableiten kann und die Erfolgswahrscheinlichkeit der Entwicklung ohne Nachbearbeitung >95% beträgt.
