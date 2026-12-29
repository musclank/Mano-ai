# Mano AI — Import Wireseal source (Android-friendly)

The pinned source import is automated so it can be run from GitHub's website without a local computer.

## Run the import

1. Open the Mano AI repository: https://github.com/musclank/Mano-ai
2. Open the branch selector and choose `feat/wireseal-core-migration`.
3. Open the **Actions** tab.
4. Select **Import Wireseal upstream snapshot**.
5. Press **Run workflow**. Confirm the branch is `feat/wireseal-core-migration`.
6. Enter exactly `IMPORT` in the confirmation field and run it.
7. Wait for the workflow to finish. It clones the pinned public upstream commit, copies the complete source into `upstream/wireseal/` (without the upstream `.git` directory), and commits the snapshot to this migration branch.

If the workflow does not appear, check that the selected branch is `feat/wireseal-core-migration` and refresh the Actions page. If GitHub Actions is disabled for the repository, enable it under Settings → Actions → General.

## Safety

- The workflow only runs on `feat/wireseal-core-migration`; it refuses other branches.
- It requires the explicit `IMPORT` confirmation.
- It only writes `upstream/wireseal/` and does not deploy anything.
- The current production Worker `mano-ai` is not changed.
- The imported source remains pinned to `0bb8ea6c3b9f299930468ca788c3cc46dc429d6c`.
- Upstream licenses, NOTICE files, trademark policy and SPDX headers are copied with the source. Do not remove or combine them.

## After import

The source snapshot is not yet the finished Mano AI product. Next we must integrate the web, gateway and verifier workspaces, replace upstream branding/domains and signing identities, provision Mano-owned Cloudflare resources, then test in staging. Do not deploy the imported snapshot directly to production.
