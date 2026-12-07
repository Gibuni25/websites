import { launchCopy } from '../launch-copy';

export function CommunityEducation() {
  const copy = launchCopy.community;
  const projects = [
    { title: copy.primary, description: copy.primaryText, url: 'https://hopegirlsandboys.school/', action: copy.primaryLink },
    { title: copy.meali, description: copy.mealiText, url: 'https://www.americanfriendsofmeali.org/', action: copy.mealiLink },
    { title: copy.named, description: copy.namedText, url: 'https://www.americanfriendsofmeali.org/lucas-mhina-primary', action: copy.namedLink },
    { title: copy.secondary, description: copy.secondaryText },
  ];
  return <section className="company-section education-projects" aria-labelledby="education-projects-title">
    <div className="page-intro"><h2 id="education-projects-title">{copy.title}</h2><p>{copy.introduction}</p></div>
    <div className="company-equal-grid">{projects.map(project => <article className="page-panel" key={project.title}>
      <h3>{project.title}</h3><p>{project.description}</p>
      {project.url && <a className="text-button" href={project.url} target="_blank" rel="noreferrer">{project.action}</a>}
    </article>)}</div>
  </section>;
}
