/*
  Registry of third-party services that need consent. EMPTY BY DEFAULT.

  Nothing here is active: no analytics, no advertising, no third-party script.
  Activating a service requires the owner's explicit decision, an update of the
  Privacy and Cookie Policy, a CSP change in vercel.json and a new consent version.

  Advertising (when the owner decides to enable it):
  - Google AdSense in the EEA/UK/CH requires a Google-certified CMP integrated with
    the IAB TCF v2.2. The free option is Google's own "Privacy & messaging" CMP,
    configured in the AdSense dashboard. In that case the CMP replaces this banner
    for advertising purposes and sets Google Consent Mode v2 itself.
  - Because part of the audience may be minors, personalised ads stay OFF:
    ADS_CONFIG.personalised must remain false (non-personalised ads only).
*/

export const ADS_CONFIG = Object.freeze({
  enabled: false,          // set to true only with the owner's written authorisation
  provider: null,          // e.g. 'adsense' (via certified CMP) or a cookieless network
  personalised: false,     // keep false: no ad profiling (minors may use the site)
})

// Each entry: { id, category: 'necessary' | 'analytics' | 'ads', load: () => void }
// `load` must be the ONLY place that injects the service's script or pixel.
export const CONSENT_SERVICES = Object.freeze([])

export function activeServices(services = CONSENT_SERVICES) {
  return services.filter((service) => service && typeof service.id === 'string' && typeof service.load === 'function')
}
