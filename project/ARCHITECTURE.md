# Notes App Architecture Documentation

## High-Level Design Specs

### System Architecture

```
Frontend (React) ↔ Backend API (FastAPI) ↔ Database (PostgreSQL/SQLite)
```

### Core Routes and Request/Response Shapes

#### Authentication Routes

**POST /auth/register**
```json
Request: {
  "username": "string",
  "email": "string",
  "password": "string"
}
Response: {
  "access_token": "string",
  "token_type": "bearer"
}
```

**POST /auth/login**
```json
Request: {
  "username": "string",
  "password": "string"
}
Response: {
  "access_token": "string",
  "token_type": "bearer"
}
```

**GET /auth/me**
```json
Headers: { "Authorization": "Bearer <token>" }
Response: {
  "id": 1,
  "username": "string",
  "email": "string"
}
```

#### Notes CRUD Routes

**GET /notes/**
```json
Headers: { "Authorization": "Bearer <token>" }
Response: [
  {
    "id": 1,
    "title": "string",
    "content": "string",
    "is_public": false,
    "share_token": null,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
]
```

**POST /notes/**
```json
Headers: { "Authorization": "Bearer <token>" }
Request: {
  "title": "string",
  "content": "string",
  "is_public": false
}
Response: {
  "id": 1,
  "title": "string",
  "content": "string",
  "is_public": false,
  "share_token": "abc123...",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

**PUT /notes/{note_id}**
```json
Headers: { "Authorization": "Bearer <token>" }
Request: {
  "title": "string",
  "content": "string",
  "is_public": true
}
Response: {
  "id": 1,
  "title": "string",
  "content": "string",
  "is_public": true,
  "share_token": "abc123...",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

**DELETE /notes/{note_id}**
```json
Headers: { "Authorization": "Bearer <token>" }
Response: {
  "message": "Note deleted successfully"
}
```

#### Sharing Routes

**POST /notes/{note_id}/share**
```json
Headers: { "Authorization": "Bearer <token>" }
Response: {
  "share_token": "abc123...",
  "share_url": "/shared/abc123..."
}
```

**GET /shared/{share_token}**
```json
Response: {
  "id": 1,
  "title": "string",
  "content": "string",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z",
  "owner": "username"
}
```

### Authentication Approach

**JWT-based Authentication** (Chosen for its stateless nature and scalability)

**Justification:**
- Stateless: No server-side session storage required
- Scalable: Works well with multiple backend instances
- Standard: Widely supported and secure when implemented correctly
- Mobile-friendly: Easy to implement in mobile apps

**Implementation:**
- JWT tokens with 24-hour expiration
- bcrypt for password hashing (cost factor 12)
- Bearer token authentication in Authorization header
- Secure token generation using secrets module

### Database Schema

```sql
-- Users table
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username VARCHAR UNIQUE NOT NULL,
    email VARCHAR UNIQUE NOT NULL,
    hashed_password VARCHAR NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notes table
CREATE TABLE notes (
    id INTEGER PRIMARY KEY,
    title VARCHAR NOT NULL,
    content TEXT NOT NULL,
    is_public BOOLEAN DEFAULT FALSE,
    share_token VARCHAR UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    owner_id INTEGER NOT NULL,
    FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_notes_owner_id ON notes(owner_id);
CREATE INDEX idx_notes_share_token ON notes(share_token);
CREATE INDEX idx_notes_updated_at ON notes(updated_at DESC);
```

### System-Level Failure Mode & Mitigation

**Failure Mode: Database Connection Pool Exhaustion**

**Scenario:** Under high load, all database connections are occupied, causing new requests to fail or timeout.

**Mitigation Strategy:**
1. **Connection Pooling Configuration:**
   ```python
   engine = create_engine(
       database_url,
       pool_size=20,          # Base pool size
       max_overflow=30,       # Additional connections
       pool_timeout=30,       # Wait time for connection
       pool_recycle=1800,     # Recycle connections every 30 min
       pool_pre_ping=True     # Validate connections before use
   )
   ```

2. **Circuit Breaker Pattern:**
   ```python
   from circuit_breaker import CircuitBreaker
   
   db_circuit_breaker = CircuitBreaker(
       failure_threshold=5,
       recovery_timeout=30,
       expected_exception=DatabaseError
   )
   ```

3. **Database Read Replicas:** Route read-only operations to replica databases

4. **Connection Monitoring:** Implement health checks and alerts for connection pool metrics

## CRUD Specs for Notes App

### Exact Database Schema

```sql
-- Production schema with constraints and indexes
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL CHECK (length(username) >= 3),
    email VARCHAR(255) UNIQUE NOT NULL CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    hashed_password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL CHECK (length(trim(title)) > 0),
    content TEXT NOT NULL CHECK (length(trim(content)) > 0),
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    share_token VARCHAR(43) UNIQUE CHECK (share_token IS NULL OR length(share_token) = 43),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    owner_id INTEGER NOT NULL,
    FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
);

-- Performance indexes
CREATE INDEX idx_notes_owner_updated ON notes(owner_id, updated_at DESC);
CREATE INDEX idx_notes_share_token ON notes(share_token) WHERE share_token IS NOT NULL;
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);

-- Update trigger for notes.updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_notes_updated_at BEFORE UPDATE ON notes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Authentication Choice: JWT with Justification

**Choice: JWT (JSON Web Tokens)**

**Justification:**
1. **Stateless Architecture:** No server-side session storage needed
2. **Horizontal Scaling:** Multiple backend instances without shared state
3. **API-First Design:** Perfect for SPA and mobile applications  
4. **Security:** Cryptographically signed tokens prevent tampering
5. **Performance:** No database lookup needed for each request validation
6. **Standard Compliance:** RFC 7519 standard with wide library support

**Implementation Details:**
- HMAC-SHA256 algorithm for signing
- 24-hour token expiration for security/usability balance
- Automatic token refresh on user activity
- Secure token storage in client (httpOnly cookies recommended for production)

### CRUD-Specific Failure Mode & Mitigation

**Failure Mode: Concurrent Note Updates (Lost Update Problem)**

**Scenario:** Two users editing the same shared note simultaneously, where the second save overwrites the first without the user knowing about the conflict.

**Example Race Condition:**
```
Time | User A                    | User B
-----|---------------------------|---------------------------
T1   | GET note (version 1)      | 
T2   |                           | GET note (version 1)
T3   | Edits content             | Edits title
T4   | PUT note → version 2      |
T5   |                           | PUT note → overwrites A's changes!
```

**Mitigation Strategy: Optimistic Locking with ETags**

1. **Add Version Field to Schema:**
   ```sql
   ALTER TABLE notes ADD COLUMN version INTEGER DEFAULT 1;
   
   -- Update trigger to increment version
   CREATE OR REPLACE FUNCTION increment_note_version()
   RETURNS TRIGGER AS $$
   BEGIN
       NEW.version = OLD.version + 1;
       NEW.updated_at = NOW();
       RETURN NEW;
   END;
   $$ language 'plpgsql';
   
   CREATE TRIGGER increment_note_version_trigger 
   BEFORE UPDATE ON notes
   FOR EACH ROW EXECUTE FUNCTION increment_note_version();
   ```

2. **Implementation in API:**
   ```python
   @app.put("/notes/{note_id}")
   async def update_note(
       note_id: int, 
       note_update: NoteUpdate,
       if_match: str = Header(None),  # ETag header
       db: Session = Depends(get_db), 
       current_user: User = Depends(get_current_user)
   ):
       note = db.query(Note).filter(Note.id == note_id, Note.owner_id == current_user.id).first()
       if not note:
           raise HTTPException(status_code=404, detail="Note not found")
       
       # Check version conflict
       if if_match and int(if_match) != note.version:
           raise HTTPException(
               status_code=409, 
               detail="Note has been modified by another user. Please refresh and try again.",
               headers={"ETag": str(note.version)}
           )
       
       # Apply updates...
       db.commit()
       
       return note
   ```

3. **Frontend Implementation:**
   ```typescript
   const updateNote = async (noteId: number, updates: NoteUpdate, currentVersion: number) => {
       try {
           const response = await fetch(`/api/notes/${noteId}`, {
               method: 'PUT',
               headers: {
                   'If-Match': currentVersion.toString(),
                   'Content-Type': 'application/json'
               },
               body: JSON.stringify(updates)
           });
           
           if (response.status === 409) {
               // Handle conflict - show merge dialog or force refresh
               showConflictResolutionDialog();
               return;
           }
           
           return await response.json();
       } catch (error) {
           handleUpdateError(error);
       }
   };
   ```

4. **Additional Safety Measures:**
   - **Idempotency Keys:** For create operations to prevent duplicate notes
   - **Rate Limiting:** Prevent abuse of update endpoints  
   - **Audit Logging:** Track all note modifications for debugging
   - **Soft Deletes:** Mark notes as deleted rather than hard delete