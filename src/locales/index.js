/* Translation dictionaries. Flat dotted keys; values may be plural objects
   ({ one, other, zero? }) selected with Intl.PluralRules, and may contain
   {placeholders}. Missing keys fall back to English, then to the key. */

const en = {
  'nav.workspace': 'Workspace', 'nav.build': 'Build', 'nav.overview': 'Overview', 'nav.chat': 'Chat', 'nav.models': 'Models',
  'nav.agents': 'Agents', 'nav.memory': 'Memory', 'nav.tasks': 'Tasks', 'nav.tritium': 'Tritium', 'nav.creator': 'Frontend Creator',
  'nav.uikit': 'UI kit', 'nav.components': 'Components', 'nav.pages': 'Pages', 'nav.website': 'Website', 'nav.signin': 'Sign in',
  'nav.notfound': 'Not found', 'nav.settings': 'Settings',
  'topbar.search': 'Search pages, components, actions…', 'topbar.install': 'Install', 'topbar.installHint': 'Install as an app', 'topbar.offline': 'Offline',
  'account.profile': 'Profile', 'account.settings': 'Settings', 'account.shortcuts': 'Keyboard shortcuts', 'account.help': 'Help & docs',
  'account.signout': 'Sign out', 'account.signin': 'Sign in', 'account.guest': 'Not signed in', 'account.role': 'Role: {role}',
  'notif.title': 'Notifications', 'notif.markAll': 'Mark all read', 'notif.clear': 'Clear all', 'notif.empty': 'You’re all caught up.',
  'notif.all': 'All', 'notif.unread': { one: '{count} unread', other: '{count} unread', zero: 'No unread' },
  'auth.signInTo': 'Sign in to {app}', 'auth.useAccount': 'Use your {org} account.', 'auth.passkey': 'Continue with passkey', 'auth.or': 'or',
  'auth.email': 'Email', 'auth.password': 'Password', 'auth.forgot': 'Forgot?', 'auth.remember': 'Keep me signed in on this device',
  'auth.continue': 'Continue', 'auth.twoStep': 'Two-step verification', 'auth.twoStepDesc': 'Enter the 6-digit code from your authenticator.',
  'auth.verify': 'Verify', 'auth.different': 'Use a different account', 'auth.back': 'Back to site', 'auth.welcome': 'Welcome back to {app}',
  'auth.required': 'Sign in to continue', 'auth.signedOut': 'You’ve been signed out',
  'common.cancel': 'Cancel', 'common.save': 'Save', 'common.retry': 'Retry', 'common.goHome': 'Go to overview', 'common.loading': 'Loading…',
  'error.title': 'Something went wrong', 'error.desc': 'This part of the app hit an unexpected error. The rest of {app} still works.',
  'error.tryAgain': 'Try again', 'error.details': 'Technical details',
  'forbidden.title': 'You don’t have access', 'forbidden.desc': 'Your role ({role}) is missing the “{perm}” permission.',
  'forbidden.switch': 'Change demo role',
  'update.available': 'A new version of {app} is available.', 'update.later': 'Later', 'update.reload': 'Reload',
  'update.availableVersion': '{app} {version} is available.', 'update.whatsNew': 'What’s new', 'update.install': 'Update', 'update.downloading': 'Downloading update… {pct}%', 'update.installing': 'Installing update…', 'update.ready': '{app} {version} is installed. Reload to start using it.', 'update.failed': 'Update failed: {error}', 'update.retry': 'Retry', 'update.viewRelease': 'View release', 'nav.more': 'More',
  'welcome.title': 'Welcome to {app}', 'welcome.desc': 'Press ⌘K to jump anywhere. Customize everything in Settings.'
}

const es = {
  'nav.workspace': 'Espacio de trabajo', 'nav.build': 'Crear', 'nav.overview': 'Resumen', 'nav.chat': 'Chat', 'nav.models': 'Modelos',
  'nav.agents': 'Agentes', 'nav.memory': 'Memoria', 'nav.tasks': 'Tareas', 'nav.creator': 'Creador de interfaces',
  'nav.uikit': 'Kit de UI', 'nav.components': 'Componentes', 'nav.pages': 'Páginas', 'nav.website': 'Sitio web', 'nav.signin': 'Iniciar sesión',
  'nav.notfound': 'No encontrado', 'nav.settings': 'Ajustes',
  'topbar.search': 'Buscar páginas, componentes, acciones…', 'topbar.install': 'Instalar', 'topbar.installHint': 'Instalar como app', 'topbar.offline': 'Sin conexión',
  'account.profile': 'Perfil', 'account.settings': 'Ajustes', 'account.shortcuts': 'Atajos de teclado', 'account.help': 'Ayuda y documentación',
  'account.signout': 'Cerrar sesión', 'account.signin': 'Iniciar sesión', 'account.guest': 'Sin sesión', 'account.role': 'Rol: {role}',
  'notif.title': 'Notificaciones', 'notif.markAll': 'Marcar todo como leído', 'notif.clear': 'Borrar todo', 'notif.empty': 'Estás al día.',
  'notif.all': 'Todas', 'notif.unread': { one: '{count} sin leer', other: '{count} sin leer', zero: 'Nada sin leer' },
  'auth.signInTo': 'Inicia sesión en {app}', 'auth.useAccount': 'Usa tu cuenta de {org}.', 'auth.passkey': 'Continuar con llave de acceso', 'auth.or': 'o',
  'auth.email': 'Correo', 'auth.password': 'Contraseña', 'auth.forgot': '¿La olvidaste?', 'auth.remember': 'Mantener la sesión en este dispositivo',
  'auth.continue': 'Continuar', 'auth.twoStep': 'Verificación en dos pasos', 'auth.twoStepDesc': 'Introduce el código de 6 dígitos de tu autenticador.',
  'auth.verify': 'Verificar', 'auth.different': 'Usar otra cuenta', 'auth.back': 'Volver al sitio', 'auth.welcome': 'Bienvenido de nuevo a {app}',
  'auth.required': 'Inicia sesión para continuar', 'auth.signedOut': 'Has cerrado sesión',
  'common.cancel': 'Cancelar', 'common.save': 'Guardar', 'common.retry': 'Reintentar', 'common.goHome': 'Ir al resumen', 'common.loading': 'Cargando…',
  'error.title': 'Algo salió mal', 'error.desc': 'Esta sección tuvo un error inesperado. El resto de {app} sigue funcionando.',
  'error.tryAgain': 'Intentar de nuevo', 'error.details': 'Detalles técnicos',
  'forbidden.title': 'No tienes acceso', 'forbidden.desc': 'A tu rol ({role}) le falta el permiso «{perm}».', 'forbidden.switch': 'Cambiar rol de demostración',
  'update.available': 'Hay una nueva versión de {app}.', 'update.later': 'Más tarde', 'update.reload': 'Recargar',
  'update.availableVersion': '{app} {version} está disponible.', 'update.whatsNew': 'Novedades', 'update.install': 'Actualizar', 'update.downloading': 'Descargando actualización… {pct}%', 'update.installing': 'Instalando actualización…', 'update.ready': '{app} {version} está instalado. Recarga para empezar a usarlo.', 'update.failed': 'Error al actualizar: {error}', 'update.retry': 'Reintentar', 'update.viewRelease': 'Ver versión', 'nav.more': 'Más',
  'welcome.title': 'Bienvenido a {app}', 'welcome.desc': 'Pulsa ⌘K para ir a cualquier parte. Personaliza todo en Ajustes.'
}

const fr = {
  'nav.workspace': 'Espace de travail', 'nav.build': 'Créer', 'nav.overview': 'Vue d’ensemble', 'nav.chat': 'Discussion', 'nav.models': 'Modèles',
  'nav.agents': 'Agents', 'nav.memory': 'Mémoire', 'nav.tasks': 'Tâches', 'nav.creator': 'Créateur d’interfaces',
  'nav.uikit': 'Kit UI', 'nav.components': 'Composants', 'nav.pages': 'Pages', 'nav.website': 'Site web', 'nav.signin': 'Connexion',
  'nav.notfound': 'Introuvable', 'nav.settings': 'Réglages',
  'topbar.search': 'Rechercher pages, composants, actions…', 'topbar.install': 'Installer', 'topbar.installHint': 'Installer comme application', 'topbar.offline': 'Hors ligne',
  'account.profile': 'Profil', 'account.settings': 'Réglages', 'account.shortcuts': 'Raccourcis clavier', 'account.help': 'Aide et documentation',
  'account.signout': 'Se déconnecter', 'account.signin': 'Se connecter', 'account.guest': 'Non connecté', 'account.role': 'Rôle : {role}',
  'notif.title': 'Notifications', 'notif.markAll': 'Tout marquer comme lu', 'notif.clear': 'Tout effacer', 'notif.empty': 'Vous êtes à jour.',
  'notif.all': 'Toutes', 'notif.unread': { one: '{count} non lue', other: '{count} non lues', zero: 'Aucune non lue' },
  'auth.signInTo': 'Connexion à {app}', 'auth.useAccount': 'Utilisez votre compte {org}.', 'auth.passkey': 'Continuer avec une clé d’accès', 'auth.or': 'ou',
  'auth.email': 'E-mail', 'auth.password': 'Mot de passe', 'auth.forgot': 'Oublié ?', 'auth.remember': 'Rester connecté sur cet appareil',
  'auth.continue': 'Continuer', 'auth.twoStep': 'Validation en deux étapes', 'auth.twoStepDesc': 'Saisissez le code à 6 chiffres de votre authentificateur.',
  'auth.verify': 'Vérifier', 'auth.different': 'Utiliser un autre compte', 'auth.back': 'Retour au site', 'auth.welcome': 'Bon retour sur {app}',
  'auth.required': 'Connectez-vous pour continuer', 'auth.signedOut': 'Vous avez été déconnecté',
  'common.cancel': 'Annuler', 'common.save': 'Enregistrer', 'common.retry': 'Réessayer', 'common.goHome': 'Aller à la vue d’ensemble', 'common.loading': 'Chargement…',
  'error.title': 'Une erreur est survenue', 'error.desc': 'Cette section a rencontré une erreur inattendue. Le reste de {app} fonctionne.',
  'error.tryAgain': 'Réessayer', 'error.details': 'Détails techniques',
  'forbidden.title': 'Accès refusé', 'forbidden.desc': 'Votre rôle ({role}) n’a pas la permission « {perm} ».', 'forbidden.switch': 'Changer de rôle (démo)',
  'update.available': 'Une nouvelle version de {app} est disponible.', 'update.later': 'Plus tard', 'update.reload': 'Recharger',
  'update.availableVersion': '{app} {version} est disponible.', 'update.whatsNew': 'Nouveautés', 'update.install': 'Mettre à jour', 'update.downloading': 'Téléchargement de la mise à jour… {pct} %', 'update.installing': 'Installation de la mise à jour…', 'update.ready': '{app} {version} est installé. Rechargez pour l’utiliser.', 'update.failed': 'Échec de la mise à jour : {error}', 'update.retry': 'Réessayer', 'update.viewRelease': 'Voir la version', 'nav.more': 'Plus',
  'welcome.title': 'Bienvenue dans {app}', 'welcome.desc': 'Appuyez sur ⌘K pour aller n’importe où. Personnalisez tout dans Réglages.'
}

const de = {
  'nav.workspace': 'Arbeitsbereich', 'nav.build': 'Erstellen', 'nav.overview': 'Übersicht', 'nav.chat': 'Chat', 'nav.models': 'Modelle',
  'nav.agents': 'Agenten', 'nav.memory': 'Gedächtnis', 'nav.tasks': 'Aufgaben', 'nav.creator': 'Frontend-Creator',
  'nav.uikit': 'UI-Kit', 'nav.components': 'Komponenten', 'nav.pages': 'Seiten', 'nav.website': 'Website', 'nav.signin': 'Anmelden',
  'nav.notfound': 'Nicht gefunden', 'nav.settings': 'Einstellungen',
  'topbar.search': 'Seiten, Komponenten, Aktionen suchen…', 'topbar.install': 'Installieren', 'topbar.installHint': 'Als App installieren', 'topbar.offline': 'Offline',
  'account.profile': 'Profil', 'account.settings': 'Einstellungen', 'account.shortcuts': 'Tastenkürzel', 'account.help': 'Hilfe & Doku',
  'account.signout': 'Abmelden', 'account.signin': 'Anmelden', 'account.guest': 'Nicht angemeldet', 'account.role': 'Rolle: {role}',
  'notif.title': 'Benachrichtigungen', 'notif.markAll': 'Alle als gelesen markieren', 'notif.clear': 'Alle löschen', 'notif.empty': 'Alles erledigt.',
  'notif.all': 'Alle', 'notif.unread': { one: '{count} ungelesen', other: '{count} ungelesen', zero: 'Nichts ungelesen' },
  'auth.signInTo': 'Bei {app} anmelden', 'auth.useAccount': 'Verwende dein {org}-Konto.', 'auth.passkey': 'Mit Passkey fortfahren', 'auth.or': 'oder',
  'auth.email': 'E-Mail', 'auth.password': 'Passwort', 'auth.forgot': 'Vergessen?', 'auth.remember': 'Auf diesem Gerät angemeldet bleiben',
  'auth.continue': 'Weiter', 'auth.twoStep': 'Zwei-Schritt-Verifizierung', 'auth.twoStepDesc': 'Gib den 6-stelligen Code aus deiner Authenticator-App ein.',
  'auth.verify': 'Bestätigen', 'auth.different': 'Anderes Konto verwenden', 'auth.back': 'Zurück zur Website', 'auth.welcome': 'Willkommen zurück bei {app}',
  'auth.required': 'Zum Fortfahren anmelden', 'auth.signedOut': 'Du wurdest abgemeldet',
  'common.cancel': 'Abbrechen', 'common.save': 'Speichern', 'common.retry': 'Erneut versuchen', 'common.goHome': 'Zur Übersicht', 'common.loading': 'Lädt…',
  'error.title': 'Etwas ist schiefgelaufen', 'error.desc': 'Dieser Bereich hatte einen unerwarteten Fehler. Der Rest von {app} funktioniert weiter.',
  'error.tryAgain': 'Erneut versuchen', 'error.details': 'Technische Details',
  'forbidden.title': 'Kein Zugriff', 'forbidden.desc': 'Deiner Rolle ({role}) fehlt die Berechtigung „{perm}“.', 'forbidden.switch': 'Demo-Rolle ändern',
  'update.available': 'Eine neue Version von {app} ist verfügbar.', 'update.later': 'Später', 'update.reload': 'Neu laden',
  'update.availableVersion': '{app} {version} ist verfügbar.', 'update.whatsNew': 'Neuigkeiten', 'update.install': 'Aktualisieren', 'update.downloading': 'Update wird geladen… {pct} %', 'update.installing': 'Update wird installiert…', 'update.ready': '{app} {version} ist installiert. Neu laden, um es zu verwenden.', 'update.failed': 'Update fehlgeschlagen: {error}', 'update.retry': 'Erneut versuchen', 'update.viewRelease': 'Release ansehen', 'nav.more': 'Mehr',
  'welcome.title': 'Willkommen bei {app}', 'welcome.desc': 'Drücke ⌘K, um überall hinzuspringen. Passe alles in den Einstellungen an.'
}

export const LOCALES = {
  en: { label: 'English', native: 'English', dict: en },
  es: { label: 'Spanish', native: 'Español', dict: es },
  fr: { label: 'French', native: 'Français', dict: fr },
  de: { label: 'German', native: 'Deutsch', dict: de }
}
