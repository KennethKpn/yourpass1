# Docker — YourPass

## Prerequis

- Docker Desktop avec Docker Compose v2.
- Un fichier `.env.local` a la racine du projet. Copier `.env.local.example`
  puis renseigner ses valeurs localement. Ne jamais ajouter de secrets dans
  l'image Docker ou dans Git.

Les valeurs `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`
doivent correspondre au projet Supabase voulu. L'URL et la cle publique sont
integrees au bundle du navigateur lors du build de production. Les autres
secrets sont transmis au serveur du conteneur via `.env.local`.

## Developpement (avec rechargement automatique)

Depuis la racine du projet :

```powershell
docker compose up --build
```

Ouvrir http://localhost:3000. Les modifications locales de fichiers sont
montees dans le conteneur et Next.js les recharge automatiquement.

Arreter avec `Ctrl+C`, ou depuis un autre terminal :

```powershell
docker compose down
```

## Image de production

Le build de production utilise la sortie autonome Next.js et une image runtime
alpine minimale. Depuis PowerShell, charger `.env.local` pour fournir les deux
variables publiques au build :

```powershell
Get-Content .env.local | ForEach-Object {
  if ($_ -match '^\s*(NEXT_PUBLIC_SUPABASE_URL|NEXT_PUBLIC_SUPABASE_ANON_KEY)=(.*)$') {
    [Environment]::SetEnvironmentVariable($matches[1], $matches[2], 'Process')
  }
}
docker compose --profile production up --build yourpass-production
```

Ouvrir http://localhost:3000. L'image utilise les memes secrets serveur de
`.env.local` au demarrage du conteneur ; seuls les deux parametres publics
Supabase sont passes au build.

## Notes

- `.dockerignore` exclut `.env*`, `.git`, `node_modules` et les sorties de
  build du contexte Docker.
- Le service de developpement monte `.env.local` comme variables d'execution.
- Si la liste des dependances change, reconstruire le service de
  developpement avec `docker compose up --build`.
- Le build de production doit passer `npm run build`. Corriger les erreurs
  TypeScript preexistantes avant de pouvoir generer l'image de production.
