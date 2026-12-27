/**
 * Cadensa SMART on FHIR (OAuth 2.0 + PKCE) Preparation Module
 * Prepara la interoperabilidad hospitalaria sin credenciales hardcodeadas,
 * sin llamadas externas automáticas y sin exponer PII fuera del dispositivo.
 */

import { FhirDiagnosticReport } from './fhirExport';

export interface SmartLaunchConfig {
  iss: string;
  clientId: string;
  redirectUri: string;
  scope?: string;
  state?: string;
}

export interface SmartCapabilityCheck {
  valid: boolean;
  authorizeEndpoint?: string;
  tokenEndpoint?: string;
  reason?: string;
}

export function generatePkceCodeVerifier(): string {
  const bytes = new Uint8Array(32);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function generatePkceCodeChallenge(verifier: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const data = new TextEncoder().encode(verifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const bytes = new Uint8Array(digest);
    let bin = '';
    for (const b of bytes) {
      bin += String.fromCharCode(b);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  return verifier;
}

export function buildSmartAuthorizeUrl(
  authorizeEndpoint: string,
  config: SmartLaunchConfig,
  codeChallenge: string
): string {
  const url = new URL(authorizeEndpoint);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', config.clientId);
  url.searchParams.set('redirect_uri', config.redirectUri);
  url.searchParams.set('scope', config.scope || 'launch/patient patient/DiagnosticReport.write openid fhirUser');
  url.searchParams.set('aud', config.iss);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  if (config.state) {
    url.searchParams.set('state', config.state);
  }
  return url.toString();
}

export function validateSmartCapabilityStatement(statement: unknown): SmartCapabilityCheck {
  if (!statement || typeof statement !== 'object') {
    return { valid: false, reason: 'CapabilityStatement vacío o inválido' };
  }
  const rest = (statement as { rest?: Array<{ security?: { extension?: Array<{ url?: string; extension?: Array<{ url?: string; valueUri?: string }> }> } }> }).rest;
  const oauthExt = rest?.[0]?.security?.extension?.find((e) =>
    String(e.url || '').includes('oauth-uris')
  );
  const authorizeEndpoint = oauthExt?.extension?.find((e) => e.url === 'authorize')?.valueUri;
  const tokenEndpoint = oauthExt?.extension?.find((e) => e.url === 'token')?.valueUri;

  if (!authorizeEndpoint || !tokenEndpoint) {
    return { valid: false, reason: 'Faltan endpoints oauth-uris (authorize/token) en CapabilityStatement' };
  }
  return { valid: true, authorizeEndpoint, tokenEndpoint };
}

export function bundleFhirReportForEhr(report: FhirDiagnosticReport) {
  return {
    resourceType: 'Bundle',
    type: 'transaction',
    entry: [
      {
        fullUrl: `urn:uuid:${report.id}`,
        resource: report,
        request: {
          method: 'POST',
          url: 'DiagnosticReport',
        },
      },
    ],
  };
}
