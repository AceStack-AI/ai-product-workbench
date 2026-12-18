export async function showRollout(request, output) {
    try {
        const report = await request('/api/rollout');
        output.replaceChildren();
        const conclusion = document.createElement('p');
        conclusion.textContent = report.decision.state === 'approve' ? 'Approval recommended' : 'Hold this revision';
        const cohorts = document.createElement('ul');
        for (const [name, stats] of Object.entries(report.segments)) {
            const row = document.createElement('li');
            row.textContent = `${name}: ${stats.accepted}/${stats.attempted} accepted · p95 ${stats.p95Ms ?? 'unavailable'} ms`;
            cohorts.append(row);
        }
        output.append(conclusion, cohorts);
    } catch (error) { output.textContent = error.message; }
}
