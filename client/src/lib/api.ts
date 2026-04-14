export type ContactTag = 
  | 'newsletter'
  | 'starter-kit'
  | 'framework-interest'
  | 'product-waitlist'
  | 'contact-form';

export interface BrevoContactPayload {
  email: string;
  attributes?: {
    FIRSTNAME?: string;
    LASTNAME?: string;
    COMPANY?: string;
    WORKFLOW?: string;
    KPIS?: string;
    FAILURE_MODE?: string;
    MESSAGE?: string;
    SOURCE?: string;
  };
  tags: ContactTag[];
  listIds?: number[];
  updateEnabled?: boolean;
}

export interface FormSubmission {
  email: string;
  name?: string;
  company?: string;
  workflow?: string;
  kpis?: string;
  failureMode?: string;
  message?: string;
  source: string;
  tags: ContactTag[];
}

function buildBrevoPayload(data: FormSubmission): BrevoContactPayload {
  const nameParts = data.name?.split(' ') || [];
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  return {
    email: data.email,
    attributes: {
      FIRSTNAME: firstName || undefined,
      LASTNAME: lastName || undefined,
      COMPANY: data.company || undefined,
      WORKFLOW: data.workflow || undefined,
      KPIS: data.kpis || undefined,
      FAILURE_MODE: data.failureMode || undefined,
      MESSAGE: data.message || undefined,
      SOURCE: data.source,
    },
    tags: data.tags,
    updateEnabled: true,
  };
}

export async function submitToBrevo(data: FormSubmission): Promise<{ success: boolean; message: string }> {
  const payload = buildBrevoPayload(data);

  console.log('[Brevo-Ready Payload]', JSON.stringify(payload, null, 2));

  try {
    const response = await fetch('/api/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      if (response.status === 404) {
        console.log('[Dev Mode] API endpoint not configured - simulating success');
        return { success: true, message: 'Submitted successfully (dev mode)' };
      }
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.log('[Dev Mode] API not available - submission logged to console');
    return { success: true, message: 'Submitted successfully (dev mode)' };
  }
}

export async function subscribeNewsletter(email: string, source: string = 'newsletter-footer') {
  return submitToBrevo({
    email,
    source,
    tags: ['newsletter'],
  });
}

export async function requestStarterKit(email: string, source: string = 'starter-kit-cta') {
  return submitToBrevo({
    email,
    source,
    tags: ['starter-kit', 'framework-interest'],
  });
}

export async function joinWaitlist(email: string, source: string = 'waitlist') {
  return submitToBrevo({
    email,
    source,
    tags: ['product-waitlist'],
  });
}

export async function submitContactForm(data: {
  email: string;
  name?: string;
  company?: string;
  workflow?: string;
  kpis?: string;
  failureMode?: string;
  message?: string;
}) {
  return submitToBrevo({
    ...data,
    source: 'contact-form',
    tags: ['contact-form', 'framework-interest'],
  });
}
