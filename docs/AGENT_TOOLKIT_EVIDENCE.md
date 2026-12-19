# AWS Agent Toolkit & Amplify Gen 3 Proof

This file documents the installation and real usage of the official **`aws-amplify` skill** from the **AWS Agent Toolkit** (`aws agent-toolkit`) and **`aws amplifygen3`** CLI used to build and deploy **SendaOps** for the **AWS Amplify Your Ideas Competition (2026)**.

---

## 1. Installing `aws-amplify` via AWS Agent Toolkit

Command executed with **AWS CLI v2 (`2.43.7`)**:

```bash
aws agent-toolkit add-skill --skill-name aws-amplify
```

Observed CLI output:

```text
  Installed aws-amplify (v3) to Claude Code — ~/.claude/skills.
  Installed aws-amplify (v3) to Codex — ~/.agents/skills/.
  Installed aws-amplify (v3) to Cursor — ~/.cursor/skills.
  Installed aws-amplify (v3) to Kiro — ~/.kiro/skills.
```

---

## 2. Verifying Installed Skill State

Command executed:

```bash
aws agent-toolkit check-skill-updates --all
```

Observed JSON verification:

```json
{
  "skills": [
    {
      "agent": "Universal (Codex, Devin, Gemini CLI, OpenCode, Windsurf)",
      "name": "aws-amplify",
      "path": "~/.agents/skills/aws-amplify/SKILL.md",
      "installedVersion": "v3",
      "latestVersion": "v3",
      "updateAvailable": false
    },
    {
      "agent": "Claude Code",
      "name": "aws-amplify",
      "path": "~/.claude/skills/aws-amplify/SKILL.md",
      "installedVersion": "v3",
      "latestVersion": "v3",
      "updateAvailable": false
    },
    {
      "agent": "Cursor",
      "name": "aws-amplify",
      "path": "~/.cursor/skills/aws-amplify/SKILL.md",
      "installedVersion": "v3",
      "latestVersion": "v3",
      "updateAvailable": false
    },
    {
      "agent": "Kiro",
      "name": "aws-amplify",
      "path": "~/.kiro/skills/aws-amplify/SKILL.md",
      "installedVersion": "v3",
      "latestVersion": "v3",
      "updateAvailable": false
    }
  ]
}
```

---

## 3. Deploying SendaOps with `aws amplifygen3` (Using `amplify.jsonc`)

Following the `aws-amplify` skill workflow (`aws amplifygen3 app list` -> `create` -> `deploy` -> `deploy -e production`):

- Configuration file: [`amplify.jsonc`](../amplify.jsonc) (`pnpm install --frozen-lockfile`, `pnpm build`, `dist/sendaops/browser`, SPA fallback `/index.html`).
- Production deployment (`us-east-1`):

```text
Deploying to App "sendaops"
✓ Built in 9.8s
✓ Deployed in 1.1s
✓ Deployment succeeded! (13s)

DeploymentID nclcn07h7k created in Environment production!
  Visit:    https://sendaops.amplify.app
✓ https://sendaops.amplify.app answers 200
```

- Git-connected mirror (`us-east-2`):

```text
DEPLOYMENT ID        ENVIRONMENT  STATUS     CREATED AT            URL
fhf1oa79p3 (ACTIVE)  production   SUCCEEDED  2026-12-19 14:14 CST  https://fhf1oa79p3--sendaops-vfyf29.amplify.app
```
