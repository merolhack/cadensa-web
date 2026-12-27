import { describe, it, expect } from 'vitest';
import {
  buildSmartAuthorizeUrl,
  bundleFhirReportForEhr,
  generatePkceCodeChallenge,
  generatePkceCodeVerifier,
  validateSmartCapabilityStatement,
} from './smartOnFhir';
import { generateFhirDiagnosticReport } from './fhirExport';

describe('smartOnFhir (P3 SMART on FHIR PKCE & EHR Bundle)', () => {
  it('genera code_verifier/challenge PKCE S256 y URL de autorización válida', async () => {
    const verifier = generatePkceCodeVerifier();
    expect(verifier.length).toBeGreaterThanOrEqual(43);

    const challenge = await generatePkceCodeChallenge(verifier);
    expect(challenge.length).toBeGreaterThan(10);

    const authUrl = buildSmartAuthorizeUrl(
      'https://fhir.example.org/oauth/authorize',
      {
        iss: 'https://fhir.example.org/r4',
        clientId: 'cadensa-ehr-client',
        redirectUri: 'https://cadensa-web.pages.dev/callback',
        state: 'st_123',
      },
      challenge
    );
    expect(authUrl).toContain('code_challenge_method=S256');
    expect(authUrl).toContain('client_id=cadensa-ehr-client');
    expect(authUrl).toContain('state=st_123');
  });

  it('valida CapabilityStatement SMART y empaqueta DiagnosticReport en Bundle transaction', () => {
    const invalid = validateSmartCapabilityStatement({});
    expect(invalid.valid).toBe(false);

    const valid = validateSmartCapabilityStatement({
      rest: [
        {
          security: {
            extension: [
              {
                url: 'http://fhir-registry.smarthealthit.org/StructureDefinition/oauth-uris',
                extension: [
                  { url: 'authorize', valueUri: 'https://fhir.example.org/authorize' },
                  { url: 'token', valueUri: 'https://fhir.example.org/token' },
                ],
              },
            ],
          },
        },
      ],
    });
    expect(valid.valid).toBe(true);
    expect(valid.authorizeEndpoint).toBe('https://fhir.example.org/authorize');

    const report = generateFhirDiagnosticReport({
      patientId: 'anon-patient-1',
      exportDate: '2026-12-27',
      clinicianNotes: 'Progreso estable',
      recentSessions: [],
      metrics: {
        averageAccuracy: 92,
        averageBpm: 75,
        totalSessions: 5,
        totalMinutes: 25,
        totalSyllables: 500,
        vocalJitterMs: 12,
        rhythmAdherenceLevel: 'Óptimo',
        activeStreakDays: 3,
        xpPoints: 150,
        clinicalRecommendations: ['Continuar práctica diaria.'],
      },
    });
    const bundle = bundleFhirReportForEhr(report);
    expect(bundle.resourceType).toBe('Bundle');
    expect(bundle.type).toBe('transaction');
    expect(bundle.entry[0].resource.resourceType).toBe('DiagnosticReport');
  });
});
