export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'MediUrgence API',
    version: '1.0.0',
    description: `
## MediUrgence — Système de Gestion des Dossiers Médicaux aux Urgences

**Architecture :** Hexagonale (Ports & Adapters) | **Runtime :** Bun + Express | **ORM :** Drizzle + PostgreSQL

### Authentification
Toutes les routes protégées nécessitent un \`Bearer <accessToken>\` dans le header \`Authorization\`.
Le **Refresh Token** est stocké dans un cookie \`httpOnly\` et rotatif à chaque usage.

### Rôles disponibles
| Rôle | Description |
|------|-------------|
| \`ADMIN\` | Accès total |
| \`MAJOR\` | Médecin chef — plannings, tous dossiers |
| \`MEDECIN\` | Consultations, dossiers patients |
| \`INFIRMIER\` | Plannings (lecture + validation soins) |
| \`PATIENT\` | Confirmation de soins via mobile |
    `,
    contact: { name: 'MediUrgence Team', email: 'dev@mediurgence.local' },
    license: { name: 'Private' },
  },
  servers: [
    { url: 'http://localhost:3000/api/v1', description: 'Local development' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Success: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { type: 'object' },
        },
      },
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'NOT_FOUND' },
              message: { type: 'string', example: 'Resource not found' },
            },
          },
        },
      },
      Vitals: {
        type: 'object',
        properties: {
          height: { type: 'number', example: 175, description: 'cm' },
          weight: { type: 'number', example: 70, description: 'kg' },
          pulse: { type: 'number', example: 72, description: 'bpm' },
          bloodPressureSys: { type: 'number', example: 120 },
          bloodPressureDia: { type: 'number', example: 80 },
          temperature: { type: 'number', example: 37.2, description: '°C' },
          respiratoryRate: { type: 'number', example: 16 },
        },
      },
      Patient: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          firstName: { type: 'string', example: 'Jean' },
          lastName: { type: 'string', example: 'Dupont' },
          birthDate: { type: 'string', format: 'date-time' },
          gender: { type: 'string', enum: ['M', 'F', 'OTHER'] },
          profession: { type: 'string', nullable: true },
          phone: { type: 'string', nullable: true },
          address: { type: 'string', nullable: true },
          emergencyContact: { type: 'string', nullable: true },
          emergencyPhone: { type: 'string', nullable: true },
          isDeleted: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      MedicalRecord: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          patientId: { type: 'string', format: 'uuid' },
          createdBy: { type: 'string', format: 'uuid' },
          consultationNumber: { type: 'integer', example: 42 },
          consultationDate: { type: 'string', format: 'date-time' },
          motif: { type: 'string', nullable: true },
          vitals: { $ref: '#/components/schemas/Vitals', nullable: true },
          diseaseHistory: { type: 'string', nullable: true },
          currentTreatments: { type: 'string', nullable: true },
          allergies: { type: 'string', nullable: true },
          clinicalExams: { type: 'string', nullable: true },
          syndromaticSummary: { type: 'string', nullable: true },
          presumptiveDiagnosis: { type: 'string', nullable: true },
          complementaryExams: { type: 'string', nullable: true },
          symptomaticTreatment: { type: 'string', nullable: true },
          examResults: { type: 'string', nullable: true },
          certainDiagnosis: { type: 'string', nullable: true },
          specificTreatment: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CarePlan: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          patientId: { type: 'string', format: 'uuid' },
          nurseId: { type: 'string', format: 'uuid' },
          createdBy: { type: 'string', format: 'uuid' },
          roomNumber: { type: 'string', example: 'A12' },
          bedNumber: { type: 'string', example: '3' },
          careType: { type: 'string', example: 'Injection IV - Pénicilline' },
          scheduledAt: { type: 'string', format: 'date-time' },
          notes: { type: 'string', nullable: true },
          status: { type: 'string', enum: ['PLANNED', 'VALIDATED', 'CONFIRMED', 'LATE', 'CANCELLED'] },
          nurseValidatedAt: { type: 'string', format: 'date-time', nullable: true },
          patientConfirmedAt: { type: 'string', format: 'date-time', nullable: true },
          signatureData: { type: 'string', nullable: true, description: 'Base64 PNG signature from patient Flutter app' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          login: { type: 'string', example: 'dr.martin' },
          role: { type: 'string', enum: ['ADMIN', 'MAJOR', 'MEDECIN', 'INFIRMIER', 'PATIENT'] },
          isActive: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      PaginatedResponse: {
        type: 'object',
        properties: {
          data: { type: 'array', items: {} },
          total: { type: 'integer' },
          nextCursor: { type: 'string', format: 'uuid', nullable: true },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  tags: [
    { name: 'Auth', description: 'Authentification, sessions, tokens' },
    { name: 'Patients', description: 'Gestion des dossiers patients' },
    { name: 'Medical Records', description: 'Consultations & antécédents médicaux' },
    { name: 'Care Plans', description: 'Plannings de soins infirmiers' },
    { name: 'Reports', description: 'Rapports & statistiques' },
    { name: 'Users', description: 'Gestion des comptes utilisateurs' },
    { name: 'System', description: 'Health check & infos système' },
  ],
  paths: {
    // ─── AUTH ─────────────────────────────────────────────────────────────────
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Connexion utilisateur',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: {
            type: 'object', required: ['login', 'password'],
            properties: {
              login: { type: 'string', example: 'admin' },
              password: { type: 'string', example: 'Admin@123456' },
            },
          }}},
        },
        responses: {
          200: { description: 'Connexion réussie — accessToken retourné, refreshToken en cookie httpOnly',
            content: { 'application/json': { schema: { type: 'object', properties: {
              success: { type: 'boolean', example: true },
              data: { type: 'object', properties: { accessToken: { type: 'string' } } },
            }}}}},
          401: { description: 'Identifiants invalides ou compte verrouillé' },
          422: { description: 'Erreur de validation' },
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Renouveler le token d\'accès',
        security: [],
        description: 'Utilise le cookie httpOnly `refresh_token`. Rotation automatique du refresh token.',
        responses: {
          200: { description: 'Nouveau pair de tokens généré' },
          401: { description: 'Refresh token invalide ou révoqué' },
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Déconnexion — révoque le refresh token',
        security: [],
        responses: { 200: { description: 'Déconnecté avec succès' } },
      },
    },
    '/auth/me/password': {
      patch: {
        tags: ['Auth'],
        summary: 'Changer son mot de passe',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: {
            type: 'object', required: ['oldPassword', 'newPassword'],
            properties: {
              oldPassword: { type: 'string' },
              newPassword: { type: 'string', description: 'Min 8 chars, 1 majuscule, 1 chiffre, 1 spécial' },
            },
          }}},
        },
        responses: { 200: { description: 'Mot de passe modifié' }, 401: { description: 'Ancien mot de passe incorrect' } },
      },
    },

    // ─── PATIENTS ─────────────────────────────────────────────────────────────
    '/patients': {
      get: {
        tags: ['Patients'],
        summary: 'Rechercher des patients',
        description: 'Recherche full-text sur nom/prénom. Pagination par curseur.',
        parameters: [
          { name: 'query', in: 'query', schema: { type: 'string' }, description: 'Recherche nom/prénom' },
          { name: 'cursor', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, maximum: 100 } },
        ],
        responses: { 200: { description: 'Liste paginée des patients',
          content: { 'application/json': { schema: { type: 'object', properties: {
            success: { type: 'boolean' },
            data: { type: 'object', properties: {
              data: { type: 'array', items: { $ref: '#/components/schemas/Patient' } },
              total: { type: 'integer' },
              nextCursor: { type: 'string', nullable: true },
            }},
          }}}}}},
      },
      post: {
        tags: ['Patients'],
        summary: 'Créer un nouveau patient',
        description: 'Vérifie l\'absence de doublon (nom + prénom + date de naissance).',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: {
            type: 'object', required: ['firstName', 'lastName', 'birthDate', 'gender'],
            properties: {
              firstName: { type: 'string', example: 'Jean' },
              lastName: { type: 'string', example: 'Dupont' },
              birthDate: { type: 'string', example: '1985-03-15' },
              gender: { type: 'string', enum: ['M', 'F', 'OTHER'] },
              profession: { type: 'string', example: 'Enseignant' },
              phone: { type: 'string', example: '+509 3700 0000' },
              address: { type: 'string' },
              emergencyContact: { type: 'string', example: 'Marie Dupont (épouse)' },
              emergencyPhone: { type: 'string', example: '+509 3700 0001' },
            },
          }}},
        },
        responses: {
          201: { description: 'Patient créé', content: { 'application/json': { schema: { $ref: '#/components/schemas/Patient' }}}},
          409: { description: 'Patient déjà existant (doublon)' },
        },
      },
    },
    '/patients/{id}': {
      get: {
        tags: ['Patients'],
        summary: 'Dossier complet d\'un patient',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Dossier patient', content: { 'application/json': { schema: { $ref: '#/components/schemas/Patient' }}}},
          404: { description: 'Patient non trouvé' },
        },
      },
      patch: {
        tags: ['Patients'],
        summary: 'Mettre à jour les informations personnelles',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/Patient' }}}},
        responses: { 200: { description: 'Patient mis à jour' }, 404: { description: 'Non trouvé' } },
      },
      delete: {
        tags: ['Patients'],
        summary: 'Suppression logique d\'un patient (ADMIN)',
        description: 'Soft delete uniquement. Aucune donnée médicale n\'est supprimée physiquement.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Patient désactivé' }, 403: { description: 'ADMIN requis' } },
      },
    },

    // ─── MEDICAL RECORDS ──────────────────────────────────────────────────────
    '/patients/{id}/records': {
      get: {
        tags: ['Medical Records'],
        summary: 'Historique des consultations d\'un patient',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
        ],
        responses: { 200: { description: 'Liste paginée des consultations' } },
      },
      post: {
        tags: ['Medical Records'],
        summary: 'Ajouter une nouvelle consultation',
        description: 'Génère automatiquement un numéro de consultation séquentiel.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: {
            type: 'object',
            properties: {
              motif: { type: 'string', example: 'Douleurs thoraciques' },
              vitals: { $ref: '#/components/schemas/Vitals' },
              diseaseHistory: { type: 'string' },
              currentTreatments: { type: 'string' },
              allergies: { type: 'string', example: 'Pénicilline, Ibuprofène' },
              clinicalExams: { type: 'string' },
              syndromaticSummary: { type: 'string' },
              presumptiveDiagnosis: { type: 'string' },
              complementaryExams: { type: 'string' },
              symptomaticTreatment: { type: 'string' },
              examResults: { type: 'string' },
              certainDiagnosis: { type: 'string' },
              specificTreatment: { type: 'string' },
            },
          }}},
        },
        responses: {
          201: { description: 'Consultation créée', content: { 'application/json': { schema: { $ref: '#/components/schemas/MedicalRecord' }}}},
          404: { description: 'Patient non trouvé' },
        },
      },
    },
    '/patients/{id}/records/{rid}': {
      get: {
        tags: ['Medical Records'],
        summary: 'Détail d\'une consultation',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'rid', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: { 200: { description: 'Détail de la consultation' }, 404: { description: 'Non trouvé' } },
      },
      patch: {
        tags: ['Medical Records'],
        summary: 'Mettre à jour une consultation',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'rid', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/MedicalRecord' }}}},
        responses: { 200: { description: 'Consultation mise à jour' } },
      },
    },

    // ─── CARE PLANS ───────────────────────────────────────────────────────────
    '/care-plans': {
      get: {
        tags: ['Care Plans'],
        summary: 'Planning des soins',
        description: 'Accessible à tous les utilisateurs authentifiés. Filtrage par date, infirmier, patient, statut.',
        parameters: [
          { name: 'date', in: 'query', schema: { type: 'string', example: '2024-12-15' }, description: 'Filtrer par jour (YYYY-MM-DD)' },
          { name: 'nurseId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'patientId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['PLANNED', 'VALIDATED', 'CONFIRMED', 'LATE', 'CANCELLED'] } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
        ],
        responses: { 200: { description: 'Planning des soins', content: { 'application/json': { schema: {
          type: 'array', items: { $ref: '#/components/schemas/CarePlan' },
        }}}}},
      },
      post: {
        tags: ['Care Plans'],
        summary: 'Créer un planning de soin (MAJOR)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: {
            type: 'object',
            required: ['patientId', 'nurseId', 'roomNumber', 'bedNumber', 'careType', 'scheduledAt'],
            properties: {
              patientId: { type: 'string', format: 'uuid' },
              nurseId: { type: 'string', format: 'uuid' },
              roomNumber: { type: 'string', example: 'A12' },
              bedNumber: { type: 'string', example: '3' },
              careType: { type: 'string', example: 'Injection IV - Pénicilline 500mg' },
              scheduledAt: { type: 'string', format: 'date-time', example: '2024-12-15T08:00:00Z' },
              notes: { type: 'string' },
            },
          }}},
        },
        responses: {
          201: { description: 'Planning créé', content: { 'application/json': { schema: { $ref: '#/components/schemas/CarePlan' }}}},
          422: { description: 'L\'infirmier assigné n\'a pas le rôle INFIRMIER' },
        },
      },
    },
    '/care-plans/{id}/validate': {
      patch: {
        tags: ['Care Plans'],
        summary: 'Valider un soin comme effectué (INFIRMIER)',
        description: 'Seul l\'infirmier assigné au planning peut valider le soin.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Soin validé avec horodatage', content: { 'application/json': { schema: { $ref: '#/components/schemas/CarePlan' }}}},
          403: { description: 'Vous n\'êtes pas assigné à ce soin' },
        },
      },
    },
    '/care-plans/{id}/confirm': {
      patch: {
        tags: ['Care Plans'],
        summary: 'Confirmer la réception du soin (PATIENT — Flutter)',
        description: 'Le patient confirme via l\'application Flutter. Peut inclure une signature digitale.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          content: { 'application/json': { schema: {
            type: 'object',
            properties: { signatureData: { type: 'string', description: 'Image PNG encodée en base64' } },
          }}},
        },
        responses: { 200: { description: 'Soin confirmé par le patient' }, 403: { description: 'Ce soin ne vous appartient pas' } },
      },
    },
    '/care-plans/{id}': {
      delete: {
        tags: ['Care Plans'],
        summary: 'Supprimer un planning (MAJOR / ADMIN)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Planning supprimé' } },
      },
    },

    // ─── REPORTS ──────────────────────────────────────────────────────────────
    '/reports/consultations': {
      get: {
        tags: ['Reports'],
        summary: 'Rapport des consultations',
        parameters: [
          { name: 'dateFrom', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'dateTo', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'createdBy', in: 'query', schema: { type: 'string', format: 'uuid' }, description: 'Filtrer par médecin' },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
          { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'csv'] }, description: 'Format de l\'export' },
        ],
        responses: {
          200: { description: 'Rapport des consultations (JSON ou CSV)' },
        },
      },
    },
    '/reports/care': {
      get: {
        tags: ['Reports'],
        summary: 'Rapport des soins — taux de respect des horaires',
        parameters: [
          { name: 'dateFrom', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'dateTo', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'nurseId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'csv'] } },
        ],
        responses: {
          200: { description: 'Statistiques soins', content: { 'application/json': { schema: {
            type: 'object', properties: {
              total: { type: 'integer' },
              validated: { type: 'integer' },
              confirmed: { type: 'integer' },
              late: { type: 'integer' },
              punctualityRate: { type: 'number', description: 'Pourcentage de soins confirmés à temps' },
              data: { type: 'array', items: { $ref: '#/components/schemas/CarePlan' } },
            },
          }}}},
        },
      },
    },

    // ─── USERS ────────────────────────────────────────────────────────────────
    '/users': {
      get: {
        tags: ['Users'],
        summary: 'Liste des comptes utilisateurs (ADMIN)',
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
        ],
        responses: { 200: { description: 'Liste des utilisateurs', content: { 'application/json': { schema: {
          type: 'array', items: { $ref: '#/components/schemas/User' },
        }}}}},
      },
      post: {
        tags: ['Users'],
        summary: 'Créer un compte (ADMIN / MAJOR)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: {
            type: 'object', required: ['login', 'password', 'role'],
            properties: {
              login: { type: 'string', example: 'infirmier.durand' },
              password: { type: 'string', description: 'Min 8 chars, 1 majuscule, 1 chiffre, 1 spécial' },
              role: { type: 'string', enum: ['ADMIN', 'MAJOR', 'MEDECIN', 'INFIRMIER', 'PATIENT'] },
            },
          }}},
        },
        responses: {
          201: { description: 'Compte créé', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' }}}},
          409: { description: 'Login déjà utilisé' },
        },
      },
    },
    '/users/me': {
      get: {
        tags: ['Users'],
        summary: 'Profil de l\'utilisateur connecté',
        responses: { 200: { description: 'Profil utilisateur', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' }}}}},
      },
    },
    '/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Détail d\'un compte (ADMIN)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Compte utilisateur' }, 404: { description: 'Non trouvé' } },
      },
      patch: {
        tags: ['Users'],
        summary: 'Modifier le rôle ou statut d\'un compte (ADMIN)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          content: { 'application/json': { schema: {
            type: 'object',
            properties: {
              role: { type: 'string', enum: ['ADMIN', 'MAJOR', 'MEDECIN', 'INFIRMIER', 'PATIENT'] },
              isActive: { type: 'boolean' },
            },
          }}},
        },
        responses: { 200: { description: 'Compte mis à jour' } },
      },
      delete: {
        tags: ['Users'],
        summary: 'Supprimer un compte (ADMIN)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Compte supprimé' } },
      },
    },

    // ─── SYSTEM ───────────────────────────────────────────────────────────────
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        security: [],
        responses: {
          200: { description: 'Service opérationnel', content: { 'application/json': { schema: {
            type: 'object', properties: {
              status: { type: 'string', example: 'ok' },
              version: { type: 'string', example: '1.0.0' },
              uptime: { type: 'number' },
              timestamp: { type: 'string', format: 'date-time' },
            },
          }}}},
        },
      },
    },
  },
};
