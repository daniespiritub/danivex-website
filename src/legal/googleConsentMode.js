/*
  Google Consent Mode v2 bridge (dormant: only called when a Google tag is
  enabled in services.js). Sets every signal to "denied" before any Google tag
  loads, then updates it from the visitor's choice.

  ad_personalization is never granted while ADS_CONFIG.personalised is false,
  so even with consent Google may only serve non-personalised ads.
  Reference: https://developers.google.com/tag-platform/security/guides/consent
*/
import { ADS_CONFIG } from './services.js'

function gtag() {
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push(arguments)
}

export function consentModeSignals(granted, config = ADS_CONFIG) {
  const ads = granted?.ads === true
  return {
    ad_storage: ads ? 'granted' : 'denied',
    ad_user_data: ads ? 'granted' : 'denied',
    ad_personalization: ads && config.personalised === true ? 'granted' : 'denied',
    analytics_storage: granted?.analytics === true ? 'granted' : 'denied',
  }
}

export function setConsentDefaults() {
  gtag('consent', 'default', { ...consentModeSignals({}), wait_for_update: 500 })
  gtag('set', 'ads_data_redaction', true)
}

export function updateConsentMode(granted) {
  gtag('consent', 'update', consentModeSignals(granted))
}
