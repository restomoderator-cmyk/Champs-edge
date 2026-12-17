// Пропуск сервисного аккаунта функции для YDB. Встроенный в ydb-sdk MetadataAuthService требует ещё один большой пакет
// (@yandex-cloud/nodejs-sdk) и без него падает: «Cannot find module .../metadata-token-service» (проверено 18 декабря 2026).
// Здесь то же самое своими силами: пропуск берётся у сервиса метаданных функции и обновляется за 5 минут до конца срока.
const URL_ = 'http://169.254.169.254/computeMetadata/v1/instance/service-accounts/default/token';
module.exports.metadataTokenService = function () {
  let token = null, exp = 0;
  return {
    getToken() { return token && Date.now() < exp ? token : null; },
    async initialize() {
      const r = await fetch(URL_, { headers: { 'Metadata-Flavor': 'Google' }, signal: AbortSignal.timeout(5000) });
      if (!r.ok) throw new Error('сервис метаданных ответил ' + r.status);
      const j = await r.json(); token = j.access_token; exp = Date.now() + Math.max(60, Number(j.expires_in) - 300) * 1000;
    }
  };
};
