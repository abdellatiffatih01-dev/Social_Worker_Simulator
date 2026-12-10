/* SWS · configuration facultative du classement en ligne (Supabase).
   Par défaut : DÉSACTIVÉ → le classement reste strictement local à l'appareil.
   Pour l'activer : créez un projet Supabase, exécutez le script SQL du README, puis renseignez url + anonKey ci-dessous
   (la clé « anon » est publique par conception ; protégez la table avec des règles RLS). */
window.SWS_CONFIG = {
  supabase: { enabled: false, url: '', anonKey: '', table: 'sws_scores' }
};
