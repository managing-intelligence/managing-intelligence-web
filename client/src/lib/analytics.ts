type EventName =
  | 'page_view'
  | 'cta_click'
  | 'form_submit_success'
  | 'form_submit_error'
  | 'newsletter_signup'
  | 'starter_kit_request'
  | 'waitlist_join'
  | 'contact_form_submit';

interface EventProperties {
  page?: string;
  cta_name?: string;
  cta_location?: string;
  form_type?: string;
  source?: string;
  [key: string]: string | number | boolean | undefined;
}

const isDev = import.meta.env.DEV;

export function trackEvent(event: EventName, properties?: EventProperties) {
  const eventData = {
    event,
    properties: {
      ...properties,
      timestamp: new Date().toISOString(),
      url: window.location.pathname,
      referrer: document.referrer || undefined,
    },
  };

  if (isDev) {
    console.log('[Analytics]', eventData);
  }

  if (typeof window !== 'undefined') {
    if ((window as any).plausible) {
      (window as any).plausible(event, { props: properties });
    }

    if ((window as any).posthog) {
      (window as any).posthog.capture(event, properties);
    }
  }
}

export function trackPageView(pageName: string) {
  trackEvent('page_view', { page: pageName });
}

export function trackCtaClick(ctaName: string, location: string) {
  trackEvent('cta_click', { cta_name: ctaName, cta_location: location });
}

export function trackFormSuccess(formType: string, source?: string) {
  trackEvent('form_submit_success', { form_type: formType, source });
}

export function trackFormError(formType: string, error?: string) {
  trackEvent('form_submit_error', { form_type: formType, error });
}

export function usePageTracking(pageName: string) {
  if (typeof window !== 'undefined') {
    trackPageView(pageName);
  }
}
