import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const DEPLOY_WORKFLOW_PATH = '.github/workflows/deploy.yml';
const DAILY_SYNC_WORKFLOW_PATH = '.github/workflows/daily-sync-deploy.yml';
const ASTRO_CONFIG_PATH = 'astro.config.mjs';

function readText(path) {
    return readFileSync(path, 'utf-8');
}

function getSection(content, headerRegex, nextHeaderRegex) {
    const startMatch = content.match(headerRegex);
    assert.ok(startMatch, `Expected section matching ${headerRegex}`);
    const startIndex = startMatch.index;
    const rest = content.slice(startIndex + startMatch[0].length);
    const endMatch = nextHeaderRegex ? rest.match(nextHeaderRegex) : null;
    return endMatch
        ? content.slice(startIndex, startIndex + startMatch[0].length + endMatch.index)
        : content.slice(startIndex);
}

describe('deploy.yml — GitHub Pages publication contract (US1)', () => {
    const deployWorkflow = readText(DEPLOY_WORKFLOW_PATH);
    const astroConfig = readText(ASTRO_CONFIG_PATH);

    test('astro.config.mjs configures RafaelDeps GitHub Pages site and base path', () => {
        assert.match(astroConfig, /site:\s*['"]https:\/\/rafaeldeps\.github\.io['"]/);
        assert.match(astroConfig, /base:\s*['"]\/portal_edital['"]/);
    });

    test('triggers on push to main with relevant paths including deploy.yml itself', () => {
        const onSection = getSection(deployWorkflow, /^on:/m, /^\w+:/m);
        assert.match(onSection, /push:\s*\n\s+branches:\s*\[\s*main\s*\]/);
        assert.ok(onSection.includes("'.github/workflows/deploy.yml'"), 'push paths must include .github/workflows/deploy.yml');
        assert.ok(onSection.includes("'src/**'"));
        assert.ok(onSection.includes("'data/**'"));
        assert.ok(onSection.includes("'scripts/**'"));
        assert.ok(onSection.includes("'tests/**'"));
    });

    test('uses Node 22, ubuntu-24.04 for Playwright compatibility, deterministic npm ci and executes all quality gates in safe order', () => {
        const buildJob = getSection(deployWorkflow, /^  build:/m, /^  deploy:/m);
        assert.match(buildJob, /runs-on:\s*ubuntu-24\.04\b/);
        assert.match(deployWorkflow, /node-version:\s*22\b/);
        assert.match(deployWorkflow, /run:\s*npm ci\b/);
        assert.equal(deployWorkflow.includes('run: npm install'), false, 'deploy.yml should use npm ci instead of npm install');

        const orderedSnippets = [
            'actions/checkout@v5',
            'actions/setup-node@v5',
            'npm ci',
            'node scripts/validate-data.js',
            'npm run test:scripts',
            'npm run build',
            'npx pagefind --site dist',
            'npx playwright install --with-deps chromium',
            'npx playwright test',
            'actions/upload-pages-artifact@v3',
            'actions/deploy-pages@v4',
        ];

        let lastIndex = -1;
        for (const snippet of orderedSnippets) {
            const idx = deployWorkflow.indexOf(snippet);
            assert.notEqual(idx, -1, `Expected "${snippet}" in ${DEPLOY_WORKFLOW_PATH}`);
            assert.ok(idx > lastIndex, `Expected "${snippet}" to appear after previous gate in ${DEPLOY_WORKFLOW_PATH}`);
            lastIndex = idx;
        }
    });

    test('injects optional public plugin variables exclusively from vars.* and never secrets.*', () => {
        assert.ok(deployWorkflow.includes('PUBLIC_USERWAY_ACCOUNT_ID: ${{ vars.PUBLIC_USERWAY_ACCOUNT_ID }}'));
        assert.ok(deployWorkflow.includes('PUBLIC_CLARITY_PROJECT_ID: ${{ vars.PUBLIC_CLARITY_PROJECT_ID }}'));
        assert.ok(deployWorkflow.includes('PUBLIC_GA_MEASUREMENT_ID: ${{ vars.PUBLIC_GA_MEASUREMENT_ID }}'));
        assert.equal(deployWorkflow.includes('secrets.'), false, 'deploy.yml must not reference secrets.*');
    });

    test('applies least-privilege permissions and publishes page_url in step summary', () => {
        const topPermissions = getSection(deployWorkflow, /^permissions:/m, /^\w+:/m);
        assert.match(topPermissions, /contents:\s*read/);
        assert.equal(topPermissions.includes('contents: write'), false, 'deploy.yml must not request contents: write');
        assert.equal(topPermissions.includes('pages: write'), false, 'pages: write should be scoped only to the deploy job');
        assert.equal(topPermissions.includes('id-token: write'), false, 'id-token: write should be scoped only to the deploy job');

        const deployJob = getSection(deployWorkflow, /^  deploy:/m, null);
        assert.match(deployJob, /permissions:\s*\n(?:\s+\S+:\s*\S+\s*\n)*\s+pages:\s*write/);
        assert.match(deployJob, /permissions:\s*\n(?:\s+\S+:\s*\S+\s*\n)*\s+id-token:\s*write/);
        assert.ok(deployJob.includes('url: ${{ steps.deployment.outputs.page_url }}'));
        assert.ok(deployJob.includes('GITHUB_STEP_SUMMARY'), 'deploy job should publish URL in GITHUB_STEP_SUMMARY');
    });
});

describe('daily-sync-deploy.yml — no push overlap and Node 22 alignment (US1)', () => {
    const dailySyncWorkflow = readText(DAILY_SYNC_WORKFLOW_PATH);

    test('removes push trigger to avoid duplicate runs with deploy.yml', () => {
        const onSection = getSection(dailySyncWorkflow, /^on:/m, /^\w+:/m);
        assert.match(onSection, /schedule:/);
        assert.match(onSection, /workflow_dispatch:/);
        assert.equal(/^\s+push:/m.test(onSection), false, 'daily-sync-deploy.yml must not trigger on push');
    });

    test('aligns Node runtime to version 22', () => {
        assert.match(dailySyncWorkflow, /node-version:\s*22\b/);
    });
});

describe('deploy.yml — manual dispatch (US2)', () => {
    const deployWorkflow = readText(DEPLOY_WORKFLOW_PATH);

    test('enables workflow_dispatch without path filters and allows upload/deploy on manual runs', () => {
        const onSection = getSection(deployWorkflow, /^on:/m, /^\w+:/m);
        assert.match(onSection, /^\s+workflow_dispatch:/m);
        // Guard only skips pull_request, so workflow_dispatch executes full upload + deploy
        const deployJob = getSection(deployWorkflow, /^  deploy:/m, null);
        assert.match(deployJob, /if:\s*github\.event_name != 'pull_request'/);
    });
});

describe('deploy.yml — PR validation without deployment (US3)', () => {
    const deployWorkflow = readText(DEPLOY_WORKFLOW_PATH);

    test('triggers validation on pull_request targeting main', () => {
        const onSection = getSection(deployWorkflow, /^on:/m, /^\w+:/m);
        assert.match(onSection, /pull_request:\s*\n\s+branches:\s*\[\s*main\s*\]/);
    });

    test('guards artifact upload and deploy job against pull_request events and requires build success', () => {
        assert.match(
            deployWorkflow,
            /- name: Upload artifact\s*\n\s+if:\s*github\.event_name != 'pull_request'\s*\n\s+uses:\s*actions\/upload-pages-artifact@v3/
        );
        const deployJob = getSection(deployWorkflow, /^  deploy:/m, null);
        assert.match(deployJob, /needs:\s*build/);
        assert.match(deployJob, /if:\s*github\.event_name != 'pull_request'/);
    });
});

describe('deploy.yml & daily-sync-deploy.yml — safe concurrency (US4)', () => {
    const deployWorkflow = readText(DEPLOY_WORKFLOW_PATH);
    const dailySyncWorkflow = readText(DAILY_SYNC_WORKFLOW_PATH);

    test('isolates PR concurrency from production pages queue and keeps pages non-canceling', () => {
        const buildJob = getSection(deployWorkflow, /^  build:/m, /^  deploy:/m);
        const deployJob = getSection(deployWorkflow, /^  deploy:/m, null);

        assert.match(
            buildJob,
            /concurrency:\s*\n\s+group:\s*\$\{\{\s*github\.workflow\s*\}\}-\$\{\{\s*github\.ref\s*\}\}\s*\n\s+cancel-in-progress:\s*\$\{\{\s*github\.event_name == 'pull_request'\s*\}\}/
        );
        assert.match(
            deployJob,
            /concurrency:\s*\n\s+group:\s*"?pages"?\s*\n\s+cancel-in-progress:\s*false/
        );
        assert.match(
            dailySyncWorkflow,
            /concurrency:\s*\n\s+group:\s*"?pages"?\s*\n\s+cancel-in-progress:\s*false/
        );
    });
});
