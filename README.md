# FlatMatch — déploiement (Supabase + Vercel)

Guide pas-à-pas. Compte ~20-30 min. Tu n'as **rien à coder**, juste à suivre.

---

## Ce que tu obtiens
- Site public : choix langue → rôle → ville (devise + skyline adaptés) → formulaire → écran « X matchs trouvés ».
- Upload réel des photos (stockées dans Supabase Storage).
- Admin sécurisé : login réel (tes 3 emails), filtre par ville, onglets Réponses / Matchs, statut de chaque match (sauvegardé).
- Matching logique + couche IA optionnelle (note de compatibilité).
- Favicon 🔑 + titre « FlatMatch — Students to Students Housing Solution ».

---

## ÉTAPE 1 — Supabase : créer la base

1. Va sur ton projet **Supabase** → menu **SQL Editor** → **New query**.
2. Ouvre le fichier `supabase_schema.sql` (fourni), copie **tout** son contenu, colle-le, clique **Run**.
   → Ça crée les tables `responses` et `match_status`, les règles de sécurité (RLS), et le bucket de photos `flat-photos`.
3. Récupère tes clés : menu **Project Settings → API**. Note :
   - **Project URL** (ex. `https://abcd.supabase.co`)
   - **anon public** key
   - **service_role** key (⚠️ secrète, ne la partage jamais)

## ÉTAPE 2 — Supabase : créer les 3 comptes admin

1. Menu **Authentication → Users → Add user → Create new user**.
2. Crée ces 3 utilisateurs (email + mot de passe, coche « Auto Confirm User ») :
   - `pierregaillard443@gmail.com`  →  `Pierre.16072003`
   - `contact@loomizz.com`  →  `@1Loomizzproject`
   - `rubenteboul92300@gmail.com`  →  `Joshtobrasil`
3. (Optionnel mais conseillé) Dans **Authentication → Providers → Email**, désactive « Enable sign-ups » pour que personne d'autre ne puisse créer de compte.

## ÉTAPE 3 — GitHub : mettre le code

1. Crée un nouveau repo GitHub (privé de préférence), ex. `flatmatch`.
2. Pousse le contenu de ce dossier dedans. En ligne de commande :
   ```bash
   cd flatmatch-app
   git init
   git add .
   git commit -m "FlatMatch"
   git branch -M main
   git remote add origin https://github.com/TON-COMPTE/flatmatch.git
   git push -u origin main
   ```
   (ou glisse les fichiers via l'interface GitHub « upload files »).

## ÉTAPE 4 — Vercel : déployer

1. Va sur **Vercel → Add New → Project → Import** ton repo `flatmatch`.
2. Framework : Vercel détecte **Next.js** automatiquement. Ne touche à rien.
3. **AVANT de déployer**, ouvre **Environment Variables** et ajoute ces 4 lignes :

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | ton Project URL Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ta clé anon public |
   | `SUPABASE_SERVICE_ROLE_KEY` | ta clé service_role (secrète) |
   | `ANTHROPIC_API_KEY` | ta clé IA (peut être ajoutée plus tard) |

4. Clique **Deploy**. Attends ~1 min. C'est en ligne 🎉

## ÉTAPE 5 — Tester

- Ouvre l'URL Vercel : remplis le formulaire (offering puis looking, même ville) → tu dois arriver à l'écran final.
- Va sur `TON-URL/admin` → connecte-toi avec un des 3 comptes → tu vois les réponses et les matchs.
- Change un statut sur un match, recharge la page : il doit être conservé.

---

## Notes

- **La clé IA est optionnelle.** Sans elle, le matching logique fonctionne déjà (ville + type + budget + dates + coloc). Avec elle, chaque match reçoit une petite note de compatibilité (🤖). Tu peux l'ajouter quand tu veux dans Vercel → Settings → Environment Variables (puis redéploie).
- **Sécurité :** le public peut seulement *envoyer* le formulaire ; lire les réponses/matchs exige un compte admin, vérifié côté serveur. Les clés secrètes ne sont jamais exposées au navigateur.
- **Changer un mot de passe admin :** Supabase → Authentication → Users → … → Edit.
- **Données de test :** la base démarre vide. Pour pré-remplir avec tes profils du Sheet, on peut générer un script d'import — demande-le si besoin.

## Lancer en local (optionnel)
```bash
cp .env.local.example .env.local   # puis remplis tes clés
npm install
npm run dev                        # http://localhost:3000
```
