export function NeedAdvisor({ analysis, onAnalyze, requireAuth }) {
  return (
    <section className="need-advisor">
      <p className="need-advisor-intro">
        Décris ton besoin ou ton idée. L'IA décortique, chiffre et te propose un plan concret : stack, budget, rentabilité, marketing.
      </p>
      <form
        className="need-advisor-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!requireAuth()) return;
          onAnalyze(Object.fromEntries(new FormData(e.currentTarget).entries()));
        }}
      >
        <label>Titre du projet<input name="title" required placeholder="Ex: marketplace pour artisans locaux" /></label>
        <label className="span-2">Décris ton besoin en détail<textarea name="problem" required rows="3" placeholder="Problème, cible, ce que tu as déjà essayé..." /></label>
        <label>Solution envisagée<textarea name="solution" rows="2" placeholder="App, site, service..." /></label>
        <label>Budget total (€)<input name="budget" type="number" defaultValue="8000" /></label>
        <label>Délai<input name="timeline" placeholder="3 mois" defaultValue="3 mois" /></label>
        <label>Monétisation<input name="monetization" placeholder="Abonnement, commission..." /></label>
        <label>Prix cible<input name="price" placeholder="29€/mois" /></label>
        <label>Canal acquisition<input name="channel" placeholder="LinkedIn, SEO, terrain..." /></label>
        <label>Concurrents<input name="competitors" placeholder="Noms ou alternatives manuelles" /></label>
        <label>Complexité technique
          <select name="complexity" defaultValue="medium">
            <option value="low">Faible (no-code)</option>
            <option value="medium">Moyenne</option>
            <option value="high">Élevée</option>
          </select>
        </label>
        <label>Frontend nécessaire ?
          <select name="has_front" defaultValue="yes"><option value="yes">Oui</option><option value="no">Non / plus tard</option></select>
        </label>
        <button className="primary-button span-2" type="submit">Analyser avec l&apos;IA</button>
      </form>
      {analysis && (
        <div className="need-analysis-result">
          <h3>{analysis.summary}</h3>
          <div className="analysis-grid">
            <article className="analysis-card">
              <h4>Stack recommandée</h4>
              <p><strong>Front</strong> — {analysis.stack.front}</p>
              <p><strong>Back</strong> — {analysis.stack.back}</p>
              <p><strong>CRM</strong> — {analysis.stack.crm}</p>
              <p><strong>Marketing</strong> — {analysis.stack.marketing}</p>
            </article>
            <article className="analysis-card">
              <h4>Budget découpé</h4>
              {analysis.budget.map((row) => (
                <p key={row.label}><strong>{row.label}</strong> {row.amount} <small>{row.note}</small></p>
              ))}
            </article>
            <article className="analysis-card">
              <h4>Rentabilité</h4>
              <p><strong>Modèle</strong> {analysis.revenue.model} — {analysis.revenue.price}</p>
              <p><strong>Seuil</strong> {analysis.revenue.breakEven}</p>
              <p>{analysis.revenue.margin}</p>
            </article>
            <article className="analysis-card">
              <h4>Roadmap</h4>
              <ul>{analysis.roadmap.map((step) => <li key={step}>{step}</li>)}</ul>
            </article>
          </div>
          <div className="analysis-risks">
            <strong>Risques</strong>
            <ul>{analysis.risks.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
        </div>
      )}
    </section>
  );
}
