/* ---------- Go- : bloqueur de publicités, sur SoundCloud uniquement ----------
   Trois étages : les coupures audio ne sont jamais demandées (SoundCloud pose une seule question, « cet auditeur a-t-il des pubs ? »),
   les régies extérieures sont refusées par le navigateur pour les pages de SoundCloud (règle posée par background.js),
   et les bandeaux ou offres d'abonnement sont masqués. Les messages utiles (vérification de l'e-mail…) restent. */
const ADS_CSS = '.bannerAd,[id^="div-gpt-ad"],.l-product-banners .banner,.header__upsellWrapper,.goUpsell,.proUpsell,.upsellContainer,.quietModeUpsell,.trackMonetizationSidebarUpsell,.moreMenu__proUpsell,.header__fanUpsell,'
  + '.soundList__item:has(.promotedBadge,.sc-promoted-icon),.searchList__item:has(.promotedBadge,.sc-promoted-icon),.userSuggestion:has(.userSuggestion__promoted){display:none!important}';
const adsOn = () => !!(S.goMinus && S.goAds);
let adsHooked = false;
function hookAds() {
  if (adsHooked || !X.R) return;
  /* SoundCloud ne charge ce module qu'à la première lecture : on le charge avant, sinon le premier titre échapperait au blocage */
  const has = id => { try { return typeof X.R.c[id].exports.isUserAdConsumer === 'function'; } catch (e) { return false; } };
  let id = Object.keys(X.R.c).find(has);
  if (!id) { id = Object.keys(X.R.m || {}).find(k => /\bisUserAdConsumer\s*:\s*function/.test(Function.prototype.toString.call(X.R.m[k]))); if (id) try { X.R(id); } catch (e) { return; } }
  if (!id || !has(id)) return;
  const v = X.R.c[id].exports, f = v.isUserAdConsumer;
  v.isUserAdConsumer = function () { return adsOn() ? false : f.apply(this, arguments); };
  adsHooked = true;
}
function adSync() {
  hookAds();
  const on = adsOn(); let st = document.getElementById('cf-ads');
  if (on && !st) { st = h('style'); st.id = 'cf-ads'; st.textContent = ADS_CSS; (document.head || document.documentElement).append(st); } else if (!on && st) st.remove();
  window.postMessage({ __cfBridge: 'main->iso', kind: 'adBlock', on }, location.origin);
}
adSync();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', adSync, { once: true });
